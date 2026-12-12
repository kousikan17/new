const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { calculateEventSchedule } = require("../lib/eventState");
const { syncToAppsScript } = require("../lib/appsScript");
const { normalizeRegistrationFields, getFieldValue } = require("../lib/registrationFields");

const router = express.Router();

function getRequiredRegistrationFields(event) {
  return normalizeRegistrationFields(event.custom_fields).filter((field) => field.enabled && field.required);
}

function buildSyncPayload(registration, event) {
  return {
    id: registration.id,
    event_id: registration.event_id,
    event_title: event.title,
    google_sheet_name: event.google_sheet_name,
    registration_type: registration.registration_type,
    team_name: registration.team_name,
    members: registration.members,
    custom_fields: registration.custom_fields,
    registered_at: registration.registered_at,
    status: registration.status,
    event_custom_field_config: event.custom_fields || [],
    max_team_size: event.max_team_size || 4,
  };
}

router.post(
  "/",
  asyncHandler(async (req, res) => {
    // public endpoint for registering
    const { event_id, registration_type = 'individual', team_name, members, custom_fields = {}, student_name, email, phone, department, academic_year, student_id } = req.body;
    
    if (!event_id) {
      return res.status(400).json({ success: false, message: "Missing event_id" });
    }

    const { data: event, error: eventError } = await supabase.from("events").select("*").eq("id", event_id).single();
    if (eventError || !event) return res.status(404).json({ success: false, message: "Event not found" });
    
    const schedule = calculateEventSchedule(event);
    if (!event.registration_enabled || !schedule.registration_open) {
      let msg = "Registration is not open.";
      if (schedule.schedule_status === "completed") {
        msg = "Event has already ended. Registration is closed.";
      } else if (schedule.registration_status === "upcoming") {
        msg = "Registration has not opened yet.";
      } else if (schedule.registration_status === "closed") {
        msg = "Registration has closed.";
      }
      return res.status(400).json({ success: false, message: msg });
    }

    const isTeam = registration_type === 'team';
    let finalMembers = [];
    const requiredFields = getRequiredRegistrationFields(event);
    const minTeamSize = Math.max(1, Number(event.min_team_size) || 1);
    const maxTeamSize = Math.max(minTeamSize, Number(event.max_team_size) || 4);
    
    if (isTeam) {
       if (event.registration_type === 'individual') return res.status(400).json({ success: false, message: "Event does not support team registration" });
       if (!team_name || !members || !Array.isArray(members) || members.length === 0) {
          return res.status(400).json({ success: false, message: "Missing team details" });
       }
       if (members.length < minTeamSize) return res.status(400).json({ success: false, message: `Minimum team size is ${minTeamSize}` });
       if (members.length > maxTeamSize) return res.status(400).json({ success: false, message: `Maximum team size is ${maxTeamSize}` });
       const leaders = members.filter(m => m.is_team_leader);
       if (leaders.length !== 1) return res.status(400).json({ success: false, message: "Team must have exactly one leader" });
       
       for (const m of members) {
         const missingField = requiredFields.find((field) => !getFieldValue(m, field));
         if (missingField) return res.status(400).json({ success: false, message: `All team members must provide ${missingField.label}` });
       }
       finalMembers = members;
    } else {
       if (event.registration_type === 'team') return res.status(400).json({ success: false, message: "Event requires team registration" });
      const individual = { student_name, email, phone, student_id, department, academic_year, custom_fields };
      const missingField = requiredFields.find((field) => !getFieldValue(individual, field));
       if (missingField) return res.status(400).json({ success: false, message: `${missingField.label} is required` });
       finalMembers = [{ ...individual, is_team_leader: true }];
    }

    // Capacity Check
    if (event.maximum_participants) {
      // Each registration could have 1 or more members
      // Wait, since members are JSON, we would need to sum them up, but count on table represents total submissions.
      // If capacity is measured by individual heads, this is slightly harder now. Let's just count total rows and multiply by average or assume capacity means "teams".
      // Let's assume capacity means total registrations (teams or individuals).
      const { count, error: countError } = await supabase.from("event_registrations").select("*", { count: 'exact', head: true }).eq("event_id", event_id);
      if (countError) return res.status(500).json({ success: false, message: "Error checking capacity" });
      if (count + 1 > event.maximum_participants) {
        return res.status(400).json({ success: false, message: "Event capacity reached" });
      }
    }

    const primaryMember = finalMembers.find(m => m.is_team_leader) || finalMembers[0];

    // Extract all emails from the current request (case-insensitive)
    const newEmails = finalMembers.map(m => String(m.email).trim().toLowerCase());
    
    // Check against all existing registrations for this event
    const { data: existingRegs, error: dupError } = await supabase.from("event_registrations").select("members").eq("event_id", event_id);
    if (dupError) return res.status(500).json({ success: false, message: "Database error checking duplicates" });
    
    if (existingRegs && existingRegs.length > 0) {
      for (const reg of existingRegs) {
        if (reg.members && Array.isArray(reg.members)) {
          for (const m of reg.members) {
            const existingEmail = String(m.email).trim().toLowerCase();
            if (newEmails.includes(existingEmail)) {
              return res.status(400).json({ success: false, message: `Email ${existingEmail} is already registered for this event` });
            }
          }
        }
      }
    }

    // ONE registration = ONE row
    const insertData = {
        event_id,
        registration_type: isTeam ? 'team' : 'individual',
        team_name: isTeam ? team_name : null,
        student_name: primaryMember.student_name,
        email: primaryMember.email,
        phone: primaryMember.phone,
        student_id: primaryMember.student_id,
        department: primaryMember.department,
        academic_year: primaryMember.academic_year,
        members: finalMembers,
        custom_fields: custom_fields,
        status: 'registered',
        sync_status: 'pending'
    };

    const { data, error } = await supabase.from("event_registrations").insert([insertData]).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });

    // Spreadsheet synchronization is intentionally deferred. An admin must
    // explicitly use the sync endpoint from the registrations panel.
    res.json({ success: true, data });
  })
);

router.post(
  "/:id/sync",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: registration, error: registrationError } = await supabase
      .from("event_registrations")
      .select("*, events(*)")
      .eq("id", req.params.id)
      .single();

    if (registrationError || !registration) {
      return res.status(404).json({ success: false, message: "Registration not found" });
    }

    if (registration.sync_status === "synced") {
      return res.json({ success: true, data: registration, alreadySynced: true });
    }

    const event = registration.events;
    const syncRes = await syncToAppsScript("sync_registration", buildSyncPayload(registration, event));

    if (!syncRes?.success) {
      const syncError = syncRes?.message || "Failed to add registration to spreadsheet.";
      const { data: failedRegistration } = await supabase
        .from("event_registrations")
        .update({ sync_status: "failed", sync_error: syncError, updated_at: new Date().toISOString() })
        .eq("id", registration.id)
        .select()
        .single();
      return res.status(502).json({ success: false, message: syncError, data: failedRegistration });
    }

    if (syncRes.newly_created && syncRes.sheet_name) {
      await supabase
        .from("events")
        .update({ google_sheet_name: syncRes.sheet_name, google_sheet_gid: syncRes.sheet_gid })
        .eq("id", event.id);
    }

    const { data, error } = await supabase
      .from("event_registrations")
      .update({ sync_status: "synced", synced_at: new Date().toISOString(), sync_error: null, updated_at: new Date().toISOString() })
      .eq("id", registration.id)
      .select()
      .single();

    if (error) return res.status(500).json({ success: false, message: error.message });
    res.json({ success: true, data });
  })
);

router.get(
  "/",
  requireToken,
  asyncHandler(async (req, res) => {
    let query = supabase.from("event_registrations").select("*, events(title)").order("registered_at", { ascending: false });
    
    if (req.query.event_id) {
      query = query.eq("event_id", req.query.event_id);
    }
    
    const { data, error } = await query;
    if (error) return res.status(500).json({ success: false, message: error.message });

    const perEventMap = {};
    data.forEach(r => {
      const eId = r.event_id;
      if (!perEventMap[eId]) {
        perEventMap[eId] = { eventId: eId, eventName: r.events?.title || "Unknown", count: 0 };
      }
      perEventMap[eId].count++;
    });

    res.json({
      success: true,
      data: {
        all: data,
        total: data.length,
        perEvent: Object.values(perEventMap).sort((a, b) => b.count - a.count)
      }
    });
  })
);

router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const { data, error } = await supabase.from("event_registrations").update({ status, sync_status: "pending", synced_at: null, sync_error: null, updated_at: new Date().toISOString() }).eq("id", req.params.id).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    res.json({ success: true, data });
  })
);

router.delete(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { error } = await supabase.from("event_registrations").delete().eq("id", req.params.id);
    if (error) return res.status(500).json({ success: false, message: error.message });

    res.json({ success: true });
  })
);

module.exports = router;
