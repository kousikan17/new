const express = require("express");
const { supabase } = require("../lib/supabase");
const { getToken, requireToken, optionalAuth } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { deleteStorageFile } = require("../lib/storage");
const { syncToAppsScript } = require("../lib/appsScript");
const { calculateEventState } = require("../lib/eventState");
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
  "max_team_size",
  "custom_fields",
];

const NULLABLE_EVENT_FIELDS = [
  "category_id",
  "parent_event_id",
  "date",
  "start_time",
  "end_time",
  "registration_start_date",
  "registration_end_date",
  "maximum_participants",
];

function sanitizeEventPayload(body, { isCreate = false } = {}) {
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
  if (Object.prototype.hasOwnProperty.call(cleaned, "max_team_size")) {
    cleaned.max_team_size = Number(cleaned.max_team_size) || 4;
  }
  if (Object.prototype.hasOwnProperty.call(cleaned, "maximum_participants") && cleaned.maximum_participants !== null) {
    cleaned.maximum_participants = Number(cleaned.maximum_participants) || null;
  }
  if (isCreate && !cleaned.event_status) {
    cleaned.event_status = "draft";
  }
  return cleaned;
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

    const processedData = data.map(event => {
      event.effective_status = calculateEventState(event);
      return event;
    });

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

    const { data, error } = await query.single();
    if (error) return res.status(404).json({ success: false, message: "Event not found" });

    data.effective_status = calculateEventState(data);
    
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

    const payload = { ...sanitizeEventPayload(req.body, { isCreate: true }), custom_fields };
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
      if (!isSlugUniqueViolation(lastError)) return res.status(500).json({ success: false, message: lastError.message });
      if (hasExplicitSlug) return slugConflictResponse(res);
    }

    if (lastError || !data) {
      return res.status(409).json({ success: false, message: "Could not allocate a unique URL slug. Please try again.", field: "slug" });
    }
    
    // Sync event info to Apps Script (await so failures are logged & surfaced without failing DB save)
    const sheetSync = await syncToAppsScript("sync_event", buildEventSheetPayload(data));

    res.json({ success: true, data, sheetSync });
  })
);

// Update event
router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const updates = sanitizeEventPayload(req.body);
    updates.updated_at = new Date().toISOString();
    
    const { data: oldRecord } = await supabase.from("events").select("*").eq("id", req.params.id).single();
    if (!oldRecord) return res.status(404).json({ success: false, message: "Event not found" });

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

    let data;
    let error;
    let lastError;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const updatePayload = { ...updates };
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

    res.json({ success: true, data, sheetSync });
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

// Create Google Sheet tab for event
router.post(
  "/:id/sheet",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: event, error: getError } = await supabase.from("events").select("*").eq("id", req.params.id).single();
    if (getError || !event) return res.status(404).json({ success: false, message: "Event not found" });

  if (event.google_sheet_name || event.google_sheet_gid === "__GENERATING__") {
     return res.status(409).json({ success: false, message: "Google Sheet has already been generated for this event." });
    }

   // Claim generation atomically so double-clicks or concurrent tabs cannot
   // create/configure the same event sheet twice.
   const { data: claimedEvent, error: claimError } = await supabase
    .from("events")
    .update({ google_sheet_gid: "__GENERATING__", updated_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .is("google_sheet_name", null)
    .is("google_sheet_gid", null)
    .select()
    .single();

   if (claimError || !claimedEvent) {
    return res.status(409).json({ success: false, message: "Google Sheet generation is already in progress or has completed." });
   }

   const syncRes = await syncToAppsScript('create_event_sheet', { event_id: claimedEvent.id, event_title: claimedEvent.title, custom_fields: claimedEvent.custom_fields || [], max_team_size: claimedEvent.max_team_size || 4 });
    if (syncRes && syncRes.success) {
       const { sheet_name, sheet_gid } = syncRes;
       const { data, error } = await supabase.from("events").update({ google_sheet_name: sheet_name, google_sheet_gid: sheet_gid, updated_at: new Date().toISOString() }).eq("id", claimedEvent.id).select().single();
       if (error) {
         await supabase.from("events").update({ google_sheet_gid: null, updated_at: new Date().toISOString() }).eq("id", claimedEvent.id).eq("google_sheet_gid", "__GENERATING__");
         return res.status(500).json({ success: false, message: error.message });
       }
       return res.json({ success: true, data: { sheet_name, sheet_gid } });
    }

  await supabase.from("events").update({ google_sheet_gid: null, updated_at: new Date().toISOString() }).eq("id", claimedEvent.id).eq("google_sheet_gid", "__GENERATING__");
    res.status(500).json({ success: false, message: syncRes?.message || "Failed to create sheet" });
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
