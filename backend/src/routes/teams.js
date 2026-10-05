const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

// Delete a team and its members
router.delete(
  "/:teamId",
  requireToken,
  asyncHandler(async (req, res) => {
    const registrationId = req.params.teamId;

    const { data: reg, error: getError } = await supabase.from("event_registrations").select("*").eq("id", registrationId).single();
    if (getError || !reg) return res.status(404).json({ success: false, message: "Team registration not found" });

    const { error } = await supabase.from("event_registrations").delete().eq("id", registrationId);
    if (error) return res.status(500).json({ success: false, message: error.message });

    res.json({ success: true, message: "Team deleted" });
  })
);

// Get members of a team
router.get(
  "/:teamId/members",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data, error } = await supabase.from("event_registrations").select("members").eq("id", req.params.teamId).single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    // Transform JSON array to look like old db records by adding fake IDs
    const members = (data.members || []).map((m, idx) => ({ ...m, id: m.id || `member_${idx}` }));
    res.json({ success: true, data: members });
  })
);

// Add member to an existing team (from admin)
router.post(
  "/:teamId/members",
  requireToken,
  asyncHandler(async (req, res) => {
    const registrationId = req.params.teamId;
    const { data: reg, error: err } = await supabase.from("event_registrations").select("*, events(*)").eq("id", registrationId).single();
    
    if (err || !reg) return res.status(404).json({ success: false, message: "Team not found" });

    const event = reg.events;
    let members = Array.isArray(reg.members) ? reg.members : [];
    
    if (members.length >= (event.max_team_size || 4)) {
       return res.status(400).json({ success: false, message: "Team is already full" });
    }

    const { student_name, email, phone, student_id, department, academic_year, is_team_leader } = req.body;
    
    let leaderFlag = is_team_leader || false;
    if (leaderFlag) {
        members = members.map(m => ({ ...m, is_team_leader: false }));
    }

    const newMember = { student_name, email, phone, student_id, department, academic_year, is_team_leader: leaderFlag, id: `member_${Date.now()}` };
    members.push(newMember);
    
    const { data: updatedReg, error: updateErr } = await supabase.from("event_registrations").update({ members }).eq("id", registrationId).select().single();
    if (updateErr) return res.status(500).json({ success: false, message: updateErr.message });

    await supabase.from("event_registrations").update({ sync_status: "pending", synced_at: null, sync_error: null, updated_at: new Date().toISOString() }).eq("id", registrationId);
    res.json({ success: true, data: newMember });
  })
);

// Remove member
router.delete(
  "/:teamId/members/:memberId",
  requireToken,
  asyncHandler(async (req, res) => {
    const registrationId = req.params.teamId;
    const { data: reg, error: err } = await supabase.from("event_registrations").select("*, events(*)").eq("id", registrationId).single();
    
    if (err || !reg) return res.status(404).json({ success: false, message: "Team not found" });

    let members = Array.isArray(reg.members) ? reg.members : [];
    const memberIndex = members.findIndex(m => String(m.id) === req.params.memberId || m.email === req.params.memberId);
    
    if (memberIndex > -1) {
        const wasLeader = members[memberIndex].is_team_leader;
        members.splice(memberIndex, 1);
        if (wasLeader && members.length > 0) {
            members[0].is_team_leader = true; // reassigned
        }
    }
    
    const { data: updatedReg, error: updateErr } = await supabase.from("event_registrations").update({ members }).eq("id", registrationId).select().single();
    if (updateErr) return res.status(500).json({ success: false, message: updateErr.message });

    await supabase.from("event_registrations").update({ sync_status: "pending", synced_at: null, sync_error: null, updated_at: new Date().toISOString() }).eq("id", registrationId);
    res.json({ success: true });
  })
);

// Change leader
router.put(
  "/:teamId/leader/:memberId",
  requireToken,
  asyncHandler(async (req, res) => {
    const registrationId = req.params.teamId;
    const { data: reg, error: err } = await supabase.from("event_registrations").select("*, events(*)").eq("id", registrationId).single();
    
    if (err || !reg) return res.status(404).json({ success: false, message: "Team not found" });

    let members = Array.isArray(reg.members) ? reg.members : [];
    
    members = members.map(m => ({
        ...m,
        is_team_leader: (String(m.id) === req.params.memberId || m.email === req.params.memberId)
    }));
    
    const { data: updatedReg, error: updateErr } = await supabase.from("event_registrations").update({ members }).eq("id", registrationId).select().single();
    if (updateErr) return res.status(500).json({ success: false, message: updateErr.message });

    await supabase.from("event_registrations").update({ sync_status: "pending", synced_at: null, sync_error: null, updated_at: new Date().toISOString() }).eq("id", registrationId);
    res.json({ success: true, data: members });
  })
);

module.exports = router;
