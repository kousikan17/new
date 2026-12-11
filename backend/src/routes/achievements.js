const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken, optionalAuth } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { deleteStorageFile } = require("../lib/storage");

const router = express.Router();

function sanitizeAchievementPayload(body) {
  const payload = {};
  if (body.title !== undefined) payload.title = String(body.title).trim();
  if (body.description !== undefined) payload.description = body.description;
  if (body.award !== undefined) payload.award = body.award || null;
  if (body.position !== undefined) payload.position = body.position || null;
  if (body.team_person !== undefined || body.team !== undefined) {
    payload.team_person = (body.team_person !== undefined ? body.team_person : body.team) || null;
  }
  if (body.year !== undefined) {
    payload.year = body.year !== "" && body.year !== null ? String(body.year) : null;
  }
  if (body.image !== undefined || body.imageUrl !== undefined) {
    payload.image = (body.image !== undefined ? body.image : body.imageUrl) || null;
  }
  if (body.public_status !== undefined || body.active !== undefined) {
    payload.public_status = Boolean(body.public_status !== undefined ? body.public_status : body.active);
  }
  if (body.featured !== undefined) payload.featured = Boolean(body.featured);
  return payload;
}

router.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    let query = supabase.from("achievements").select("*").order("created_at", { ascending: false });

    const isAdmin = !!req.admin;
    if (!isAdmin) {
      query = query.eq("public_status", true);
    }

    const { data, error } = await query;
    if (error) return res.status(500).json({ success: false, message: error.message });

    res.json({ success: true, data });
  })
);

router.post(
  "/",
  requireToken,
  asyncHandler(async (req, res) => {
    const payload = sanitizeAchievementPayload(req.body);
    if (!payload.title) return res.status(400).json({ success: false, message: "Title is required." });
    const { data, error } = await supabase.from("achievements").insert(payload).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });

    res.json({ success: true, data });
  })
);

router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const updates = sanitizeAchievementPayload(req.body);
    updates.updated_at = new Date().toISOString();
    
    const { data: oldRecord } = await supabase.from("achievements").select("image").eq("id", req.params.id).single();
    const { data, error } = await supabase.from("achievements").update(updates).eq("id", req.params.id).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    if (oldRecord && oldRecord.image && updates.image !== undefined && oldRecord.image !== updates.image) {
      await deleteStorageFile(oldRecord.image);
    }
    res.json({ success: true, data });
  })
);

router.delete(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: oldRecord } = await supabase.from("achievements").select("image").eq("id", req.params.id).single();

    const { error } = await supabase.from("achievements").delete().eq("id", req.params.id);
    if (error) return res.status(500).json({ success: false, message: error.message });

    if (oldRecord && oldRecord.image) {
      await deleteStorageFile(oldRecord.image);
    }

    res.json({ success: true });
  })
);

module.exports = router;
