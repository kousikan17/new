const express = require("express");
const { supabase } = require("../lib/supabase");
const { getToken, requireToken, optionalAuth } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { deleteStorageFile } = require("../lib/storage");
const { syncToAppsScript } = require("../lib/appsScript");
const {
  enrichEventWithState,
  parseIstDateTime,
  parseTimestampIst,
} = require("../lib/eventState");
const { normalizeRegistrationFields, validateRegistrationFields } = require("../lib/registrationFields");
const { normalizeSlug, isSlugUniqueViolation } = require("../lib/slug");

const router = express.Router();

const ALLOWED_EVENT_FIELDS = [
  "title",
  "short_description",
  "full_description",
  "event_image",
  "category",
  "category_id",
  "parent_event_id",
  "date",
  "end_date",
  "start_time",
  "end_time",
  "venue",
  "location_url",
  "event_status",
  "registration_enabled",
  "registration_start_date",
  "registration_end_date",
  "maximum_participants",
  "registration_instructions",
  "rules",
  "coordinators",
  "contact_information",
  "featured",
  "display_order",
  "registration_type",
  "min_team_size",
  "max_team_size",
  "custom_fields",
];

const NULLABLE_EVENT_FIELDS = [
  "category_id",
  "parent_event_id",
  "date",
  "end_date",
  "start_time",
  "end_time",
  "registration_start_date",
  "registration_end_date",
  "maximum_participants",
];

let schemaCapabilitiesCache = null;

async function getEventSchemaCapabilities() {
  if (schemaCapabilitiesCache) return schemaCapabilitiesCache;
  const [endDateRes, minTeamRes] = await Promise.all([
    supabase.from("events").select("end_date", { head: true, count: "exact" }),
    supabase.from("events").select("min_team_size", { head: true, count: "exact" }),
  ]);
  const caps = {
    hasEndDate: !endDateRes.error,
    hasMinTeamSize: !minTeamRes.error,
  };
  if (caps.hasEndDate && caps.hasMinTeamSize) {
    schemaCapabilitiesCache = caps;
  }
  return caps;
}

function parsePositiveInt(val) {
  const num = Number(val);
  if (!Number.isInteger(num) || num < 1) return null;
  return num;
}

function sanitizeAndValidateEventPayload(body, existingRecord = null) {
  const cleaned = {};
  for (const key of ALLOWED_EVENT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      cleaned[key] = body[key];
    }
  }
  for (const key of NULLABLE_EVENT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(cleaned, key) && cleaned[key] === "") {
      cleaned[key] = null;
    }
  }
  if (Object.prototype.hasOwnProperty.call(cleaned, "display_order")) {
    cleaned.display_order = Number(cleaned.display_order) || 0;
  }
  if (Object.prototype.hasOwnProperty.call(cleaned, "maximum_participants") && cleaned.maximum_participants !== null) {
    const parsedMaxP = parsePositiveInt(cleaned.maximum_participants);
    if (!parsedMaxP) return { error: "Maximum participants must be a positive integer." };
    cleaned.maximum_participants = parsedMaxP;
  }

  // Normalize registration timestamps with Asia/Kolkata default if timezone offset omitted
  for (const tsField of ["registration_start_date", "registration_end_date"]) {
    if (Object.prototype.hasOwnProperty.call(cleaned, tsField) && cleaned[tsField] !== null) {
      const parsed = parseTimestampIst(cleaned[tsField]);
      if (!parsed) return { error: `Invalid ${tsField.replace(/_/g, " ")} value.` };
      cleaned[tsField] = parsed.toISOString();
    }
  }

  const effectiveRegType = cleaned.registration_type ?? existingRecord?.registration_type ?? "individual";
  const hasMinUpdate = Object.prototype.hasOwnProperty.call(cleaned, "min_team_size");
  const hasMaxUpdate = Object.prototype.hasOwnProperty.call(cleaned, "max_team_size");

  if (effectiveRegType === "individual") {
    if (hasMinUpdate) cleaned.min_team_size = 1;
    if (hasMaxUpdate) cleaned.max_team_size = 1;
  } else if (hasMinUpdate || hasMaxUpdate || !existingRecord) {
    const rawMax = hasMaxUpdate ? cleaned.max_team_size : (existingRecord?.max_team_size ?? 4);
    const maxSize = parsePositiveInt(rawMax);
    if (!maxSize) {
      return { error: "Maximum team size must be a positive integer." };
    }
    const rawMin = hasMinUpdate ? cleaned.min_team_size : (existingRecord?.min_team_size ?? 1);
    const minSize = parsePositiveInt(rawMin);
    if (!minSize) {
      return { error: "Minimum team size must be a positive integer." };
    }
    if (minSize > maxSize) {
      return { error: "Minimum team size cannot exceed maximum team size." };
    }
    if (hasMaxUpdate || !existingRecord) cleaned.max_team_size = maxSize;
    if (hasMinUpdate || !existingRecord) cleaned.min_team_size = minSize;
  }

  // Validate schedule chronological order (Asia/Kolkata)
  const effectiveStartDate = Object.prototype.hasOwnProperty.call(cleaned, "date") ? cleaned.date : existingRecord?.date;
  const effectiveEndDate = (Object.prototype.hasOwnProperty.call(cleaned, "end_date") ? cleaned.end_date : existingRecord?.end_date) || effectiveStartDate;
  const effectiveStartTime = Object.prototype.hasOwnProperty.call(cleaned, "start_time") ? cleaned.start_time : existingRecord?.start_time;
  const effectiveEndTime = Object.prototype.hasOwnProperty.call(cleaned, "end_time") ? cleaned.end_time : existingRecord?.end_time;

  if (effectiveStartDate && effectiveEndDate) {
    const startAt = parseIstDateTime(effectiveStartDate, effectiveStartTime, "00:00:00");
    const endAt = parseIstDateTime(effectiveEndDate, effectiveEndTime, "23:59:59");
    if (startAt && endAt && endAt.getTime() < startAt.getTime()) {
      return { error: "Event end date and time cannot be earlier than start date and time." };
    }
  }

  const effectiveRegStart = Object.prototype.hasOwnProperty.call(cleaned, "registration_start_date")
    ? cleaned.registration_start_date
    : existingRecord?.registration_start_date;
  const effectiveRegEnd = Object.prototype.hasOwnProperty.call(cleaned, "registration_end_date")
    ? cleaned.registration_end_date
    : existingRecord?.registration_end_date;

  if (effectiveRegStart && effectiveRegEnd) {
    const regStartMs = parseTimestampIst(effectiveRegStart)?.getTime();
    const regEndMs = parseTimestampIst(effectiveRegEnd)?.getTime();
    if (regStartMs && regEndMs && regEndMs < regStartMs) {
      return { error: "Registration end time cannot be earlier than registration start time." };
    }
  }

  if (!existingRecord && !cleaned.event_status) {
    cleaned.event_status = "draft";
  }

  return { cleaned };
}

async function applySchemaCompatibility(payload) {
  const caps = await getEventSchemaCapabilities();
  const dbPayload = { ...payload };

  if (!caps.hasEndDate) {
    if (dbPayload.end_date && dbPayload.end_date !== dbPayload.date) {
      return { error: "Multi-day end_date requires running backend/migrate-event-enhancements.sql in Supabase." };
    }
    delete dbPayload.end_date;
  }

  if (!caps.hasMinTeamSize) {
    if (dbPayload.min_team_size !== undefined && Number(dbPayload.min_team_size) > 1) {
      return { error: "min_team_size requires running backend/migrate-event-enhancements.sql in Supabase." };
    }
    delete dbPayload.min_team_size;
  }

  return { dbPayload };
}

function buildEventSheetPayload(event) {
  return {
    ...event,
    category: event.event_category?.name || event.category || "",
  };
}

async function slugExists(slug, excludeId = null) {
  let query = supabase.from("events").select("id").eq("slug", slug).limit(1);
  if (excludeId) query = query.neq("id", excludeId);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

async function findAvailableSlug(baseSlug, excludeId = null) {
  let suffix = 1;
  while (true) {
    const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`;
    if (!(await slugExists(candidate, excludeId))) return candidate;
    suffix += 1;
  }
}

function slugConflictResponse(res) {
  return res.status(409).json({
    success: false,
    message: "URL slug already exists. Please choose a different slug.",
    field: "slug",
  });
}

// Get all events
router.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const isAdmin = !!req.admin;
    let query = supabase.from("events").select("*, event_category:event_categories(*), parent_event:parent_events(*)").order("display_order", { ascending: true }).order("created_at", { ascending: false });

    if (!isAdmin) {
      // Public query
      query = query.in("event_status", ["published", "registration_open", "registration_closed", "completed"]);
      
      if (req.query.parent_event_id) {
        query = query.eq("parent_event_id", req.query.parent_event_id);
      }
      
      if (req.query.category) {
        // If it's a UUID, it's category_id. 
        const isCatUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.query.category);
        if (isCatUuid) {
            query = query.eq("category_id", req.query.category);
        }
      }
    }

    const { data, error } = await query;
    if (error) return res.status(500).json({ success: false, message: error.message });

    const processedData = data.map((event) => enrichEventWithState(event));

    if (!isAdmin) {
      // Filter out drafts/archived if public query
      const publicData = processedData.filter(e => !['draft', 'archived'].includes(e.effective_status));
      return res.json({ success: true, data: publicData });
    }

    res.json({ success: true, data: processedData });
  })
);

// Get a single event by slug or id
router.get(
  "/:slugOrId",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.params.slugOrId);
    
    let query = supabase.from("events").select("*, event_category:event_categories(*), parent_event:parent_events(*)");
    if (isUuid) {
      query = query.eq("id", req.params.slugOrId);
    } else {
      query = query.eq("slug", req.params.slugOrId);
    }

    const isAdmin = !!req.admin;
    if (!isAdmin) {
      query = query.in("event_status", ["published", "registration_open", "registration_closed", "completed"]);
    }

    const { data: rawData, error } = await query.single();
    if (error || !rawData) return res.status(404).json({ success: false, message: "Event not found" });

    const data = enrichEventWithState(rawData);
    
    if (!isAdmin && ['draft', 'archived'].includes(data.effective_status)) {
       return res.status(404).json({ success: false, message: "Event not found" });
    }

    // Fetch gallery images for this event
    const { data: gallery } = await supabase.from("gallery").select("*").eq("event_id", data.id).eq("active", true).order("display_order", { ascending: true });
    if (gallery) {
      data.gallery = gallery;
    }

    // Fetch child events is no longer needed here since normal events don't have children in this way.
    // Parent events are fetched via /api/parent-events/:id

    res.json({ success: true, data });
  })
);

// Create event
router.post(
  "/",
  requireToken,
  asyncHandler(async (req, res) => {
    const custom_fields = normalizeRegistrationFields(req.body.custom_fields);
    const fieldError = validateRegistrationFields(custom_fields);
    if (fieldError) return res.status(400).json({ success: false, message: fieldError });

    const rawSlug = String(req.body.slug || "").trim();
    const hasExplicitSlug = Boolean(rawSlug);
    const baseSlug = normalizeSlug(rawSlug || req.body.title);
    if (hasExplicitSlug && !baseSlug) {
      return res.status(400).json({ success: false, message: "URL slug must contain letters or numbers.", field: "slug" });
    }
    if (!baseSlug) return res.status(400).json({ success: false, message: "Event title or URL slug is required." });

    const { cleaned, error: validationError } = sanitizeAndValidateEventPayload(req.body);
    if (validationError) return res.status(400).json({ success: false, message: validationError });

    const { dbPayload, error: compatError } = await applySchemaCompatibility({ ...cleaned, custom_fields });
    if (compatError) return res.status(400).json({ success: false, message: compatError });

    const payload = dbPayload;
    let data;
    let lastError;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      payload.slug = hasExplicitSlug ? baseSlug : await findAvailableSlug(baseSlug);
      const result = await supabase
        .from("events")
        .insert(payload)
        .select("*, event_category:event_categories(*), parent_event:parent_events(*)")
        .single();
      data = result.data;
      lastError = result.error;
      if (!lastError) break;
      if (/events_max_team_size_check/i.test(lastError.message || "")) {
        return res.status(400).json({
          success: false,
          message: "Database constraint limits max_team_size to 4. Please run backend/migrate-event-enhancements.sql in Supabase SQL Editor.",
        });
      }
      if (!isSlugUniqueViolation(lastError)) return res.status(500).json({ success: false, message: lastError.message });
      if (hasExplicitSlug) return slugConflictResponse(res);
    }

    if (lastError || !data) {
      return res.status(409).json({ success: false, message: "Could not allocate a unique URL slug. Please try again.", field: "slug" });
    }
    
    // Sync event info to Apps Script (await so failures are logged & surfaced without failing DB save)
    const sheetSync = await syncToAppsScript("sync_event", buildEventSheetPayload(data));

    res.json({ success: true, data: enrichEventWithState(data), sheetSync });
  })
);

// Update event
router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: oldRecord } = await supabase.from("events").select("*").eq("id", req.params.id).single();
    if (!oldRecord) return res.status(404).json({ success: false, message: "Event not found" });

    const { cleaned: updates, error: validationError } = sanitizeAndValidateEventPayload(req.body, oldRecord);
    if (validationError) return res.status(400).json({ success: false, message: validationError });

    updates.updated_at = new Date().toISOString();

    if (updates.custom_fields !== undefined) {
      if (oldRecord.google_sheet_name || oldRecord.google_sheet_gid === "__GENERATING__") {
        return res.status(409).json({ success: false, message: "Registration fields are locked because the Google Sheet has already been generated." });
      }
      updates.custom_fields = normalizeRegistrationFields(updates.custom_fields);
      const fieldError = validateRegistrationFields(updates.custom_fields);
      if (fieldError) return res.status(400).json({ success: false, message: fieldError });
    }
    const hasSlugUpdate = Object.prototype.hasOwnProperty.call(req.body, "slug");
    const rawSlug = hasSlugUpdate ? String(req.body.slug || "").trim() : "";
    const hasExplicitSlug = Boolean(rawSlug);
    if (hasSlugUpdate) {
      const baseSlug = normalizeSlug(rawSlug || updates.title || oldRecord.title);
      if (hasExplicitSlug && !baseSlug) {
        return res.status(400).json({ success: false, message: "URL slug must contain letters or numbers.", field: "slug" });
      }
      if (!baseSlug) return res.status(400).json({ success: false, message: "Event title or URL slug is required." });
      updates.slug = baseSlug;
    }

    const { dbPayload: compatUpdates, error: compatError } = await applySchemaCompatibility(updates);
    if (compatError) return res.status(400).json({ success: false, message: compatError });

    let data;
    let error;
    let lastError;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const updatePayload = { ...compatUpdates };
      if (hasSlugUpdate && !hasExplicitSlug) {
        updatePayload.slug = await findAvailableSlug(normalizeSlug(updates.title || oldRecord.title), req.params.id);
      }
      const result = await supabase
        .from("events")
        .update(updatePayload)
        .eq("id", req.params.id)
        .select("*, event_category:event_categories(*), parent_event:parent_events(*)")
        .single();
      data = result.data;
      error = result.error;
      lastError = error;
      if (!error) break;
      if (/events_max_team_size_check/i.test(error.message || "")) {
        return res.status(400).json({
          success: false,
          message: "Database constraint limits max_team_size to 4. Please run backend/migrate-event-enhancements.sql in Supabase SQL Editor.",
        });
      }
      if (!isSlugUniqueViolation(error)) return res.status(500).json({ success: false, message: error.message });
      if (hasExplicitSlug || !hasSlugUpdate) return slugConflictResponse(res);
    }

    if (lastError || !data) return res.status(409).json({ success: false, message: "Could not allocate a unique URL slug. Please try again.", field: "slug" });

    if (oldRecord.event_image && updates.event_image !== undefined && oldRecord.event_image !== updates.event_image) {
      await deleteStorageFile(oldRecord.event_image);
    }

    if (updates.event_status === 'archived') {
      await syncToAppsScript('archive_event', { eventId: data.id });
    }
    const sheetSync = await syncToAppsScript('sync_event', buildEventSheetPayload(data));

    res.json({ success: true, data: enrichEventWithState(data), sheetSync });
  })
);

// Delete event
router.delete(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: oldRecord } = await supabase.from("events").select("event_image").eq("id", req.params.id).single();

    const { error } = await supabase.from("events").delete().eq("id", req.params.id);
    if (error) return res.status(500).json({ success: false, message: error.message });

    if (oldRecord?.event_image) await deleteStorageFile(oldRecord.event_image);

    const sheetSync = await syncToAppsScript('delete_event', { eventId: req.params.id });

    res.json({ success: true, sheetSync });
  })
);

// Verify Google Sheet tab status against the actual configured spreadsheet
router.get(
  "/:id/sheet/status",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: event, error: getError } = await supabase.from("events").select("*").eq("id", req.params.id).single();
    if (getError || !event) return res.status(404).json({ success: false, message: "Event not found" });

    const sheetName = event.google_sheet_name || "";
    if (!sheetName) {
      return res.json({
        success: true,
        data: {
          exists: false,
          sheet_name: "",
          sheet_gid: event.google_sheet_gid || "",
          generating: event.google_sheet_gid === "__GENERATING__",
        },
      });
    }

    const verifyRes = await syncToAppsScript("verify_event_sheet", {
      event_id: event.id,
      event_title: event.title,
      google_sheet_name: sheetName,
      registration_type: event.registration_type || "individual",
    });

    if (!verifyRes.attempted || !verifyRes.success) {
      return res.status(verifyRes.attempted ? 502 : 400).json({
        success: false,
        message: verifyRes.message || "Unable to verify Google Sheet status.",
      });
    }

    // If the sheet was manually deleted in Google Sheets, reset stale DB reference so admin can recreate
    if (!verifyRes.exists) {
      await supabase
        .from("events")
        .update({ google_sheet_name: null, google_sheet_gid: null, updated_at: new Date().toISOString() })
        .eq("id", event.id);
    }

    res.json({
      success: true,
      data: {
        exists: Boolean(verifyRes.exists),
        sheet_name: verifyRes.exists ? (verifyRes.sheet_name || sheetName) : "",
        sheet_gid: verifyRes.exists ? (verifyRes.sheet_gid || event.google_sheet_gid || "") : "",
        spreadsheet_url: verifyRes.spreadsheet_url || "",
        sheets: verifyRes.sheets || [],
      },
    });
  })
);

// Create Google Sheet tab for event
router.post(
  "/:id/sheet",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: event, error: getError } = await supabase.from("events").select("*").eq("id", req.params.id).single();
    if (getError || !event) return res.status(404).json({ success: false, message: "Event not found" });

    const staleGenerating =
      event.google_sheet_gid === "__GENERATING__" &&
      event.updated_at &&
      Date.now() - new Date(event.updated_at).getTime() > 2 * 60 * 1000;

    if (event.google_sheet_name) {
      return res.status(409).json({
        success: false,
        message: "Google Sheet has already been generated for this event.",
        data: { sheet_name: event.google_sheet_name, sheet_gid: event.google_sheet_gid, already_existed: true },
      });
    }

    if (event.google_sheet_gid === "__GENERATING__" && !staleGenerating) {
      return res.status(409).json({ success: false, message: "Google Sheet generation is already in progress." });
    }

    // Claim generation atomically so double-clicks or concurrent tabs cannot
    // create/configure the same event sheet twice.
    let claimQuery = supabase
      .from("events")
      .update({ google_sheet_gid: "__GENERATING__", updated_at: new Date().toISOString() })
      .eq("id", req.params.id)
      .or("google_sheet_name.is.null,google_sheet_name.eq.");

    if (staleGenerating) {
      claimQuery = claimQuery.eq("google_sheet_gid", "__GENERATING__");
    } else {
      claimQuery = claimQuery.or("google_sheet_gid.is.null,google_sheet_gid.eq.");
    }

    const { data: claimedEvent, error: claimError } = await claimQuery.select().single();

    if (claimError || !claimedEvent) {
      return res.status(409).json({ success: false, message: "Google Sheet generation is already in progress or has completed." });
    }

    const syncRes = await syncToAppsScript("create_event_sheet", {
      event_id: claimedEvent.id,
      event_title: claimedEvent.title,
      custom_fields: claimedEvent.custom_fields || [],
      registration_type: claimedEvent.registration_type || "individual",
      min_team_size: Number(claimedEvent.min_team_size) || 1,
      max_team_size: Number(claimedEvent.max_team_size) || 4,
    });

    if (syncRes && syncRes.success && syncRes.sheet_name && syncRes.verified !== false) {
      const { sheet_name, sheet_gid } = syncRes;
      const { error } = await supabase
        .from("events")
        .update({ google_sheet_name: sheet_name, google_sheet_gid: sheet_gid, updated_at: new Date().toISOString() })
        .eq("id", claimedEvent.id)
        .select()
        .single();
      if (error) {
        await supabase
          .from("events")
          .update({ google_sheet_gid: null, updated_at: new Date().toISOString() })
          .eq("id", claimedEvent.id)
          .eq("google_sheet_gid", "__GENERATING__");
        return res.status(500).json({ success: false, message: error.message });
      }
      return res.json({
        success: true,
        data: {
          sheet_name,
          sheet_gid,
          already_existed: Boolean(syncRes.already_existed),
          verified: true,
          spreadsheet_url: syncRes.spreadsheet_url || "",
          sheets: syncRes.sheets || [],
        },
      });
    }

    await supabase
      .from("events")
      .update({ google_sheet_gid: null, updated_at: new Date().toISOString() })
      .eq("id", claimedEvent.id)
      .eq("google_sheet_gid", "__GENERATING__");

    res.status(syncRes?.attempted ? 502 : 400).json({
      success: false,
      message: syncRes?.message || "Failed to create or verify Google Sheet.",
    });
  })
);

// Duplicate event
router.post(
  "/:id/duplicate",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: event, error: getError } = await supabase.from("events").select("*").eq("id", req.params.id).single();
    if (getError || !event) return res.status(404).json({ success: false, message: "Event not found" });

    const newEvent = { ...event };
    delete newEvent.id;
    delete newEvent.created_at;
    delete newEvent.updated_at;
    delete newEvent.google_sheet_name;
    delete newEvent.google_sheet_gid;
    newEvent.title = newEvent.title + " (Copy)";
    newEvent.slug = newEvent.slug + "-copy-" + Date.now();
    newEvent.event_status = "draft";
    
    const { data, error } = await supabase
      .from("events")
      .insert(newEvent)
      .select("*, event_category:event_categories(*), parent_event:parent_events(*)")
      .single();
    if (error) return res.status(500).json({ success: false, message: error.message });

    const sheetSync = await syncToAppsScript('sync_event', buildEventSheetPayload(data));

    res.json({ success: true, data, sheetSync });
  })
);

// Retry / force-sync an event row into Google Sheets (idempotent upsert)
router.post(
  "/:id/sync",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: event, error } = await supabase
      .from("events")
      .select("*, event_category:event_categories(*), parent_event:parent_events(*)")
      .eq("id", req.params.id)
      .single();
    if (error || !event) return res.status(404).json({ success: false, message: "Event not found" });

    const sheetSync = await syncToAppsScript("sync_event", buildEventSheetPayload(event));
    if (!sheetSync.success) {
      return res.status(sheetSync.attempted ? 502 : 400).json({
        success: false,
        message: sheetSync.message || "Failed to sync event to Google Sheets.",
        sheetSync,
      });
    }

    res.json({ success: true, data: event, sheetSync });
  })
);

module.exports = router;
