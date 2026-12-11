const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken, optionalAuth } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { deleteStorageFile } = require("../lib/storage");

const router = express.Router();

function sanitizeActivityPayload(body) {
  const payload = {};
  if (body.title !== undefined) payload.title = String(body.title).trim();
  if (body.description !== undefined) payload.description = body.description;
  if (body.image !== undefined || body.imageUrl !== undefined) {
    payload.image = (body.image !== undefined ? body.image : body.imageUrl) || null;
  }
  if (body.category !== undefined) payload.category = body.category || null;
  if (body.date !== undefined) payload.date = body.date || null;
  if (body.active !== undefined) payload.active = Boolean(body.active);
  if (body.display_order !== undefined) payload.display_order = Number(body.display_order) || 0;
  return payload;
}

router.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    let query = supabase.from("activities").select("*").order("display_order", { ascending: true }).order("created_at", { ascending: false });

    const isAdmin = !!req.admin;
    if (!isAdmin) {
      query = query.eq("active", true);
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
    const payload = sanitizeActivityPayload(req.body);
    if (!payload.title) return res.status(400).json({ success: false, message: "Title is required." });
    const { data, error } = await supabase.from("activities").insert(payload).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    res.json({ success: true, data });
  })
);

router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const updates = sanitizeActivityPayload(req.body);
    updates.updated_at = new Date().toISOString();

    const { data: oldRecord } = await supabase.from("activities").select("image").eq("id", req.params.id).single();
    const { data, error } = await supabase.from("activities").update(updates).eq("id", req.params.id).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    if (oldRecord?.image && updates.image !== undefined && oldRecord.image !== updates.image) {
      await deleteStorageFile(oldRecord.image);
    }
    res.json({ success: true, data });
  })
);

router.delete(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: oldRecord } = await supabase.from("activities").select("image").eq("id", req.params.id).single();
    const { error } = await supabase.from("activities").delete().eq("id", req.params.id);
    if (error) return res.status(500).json({ success: false, message: error.message });
    if (oldRecord?.image) await deleteStorageFile(oldRecord.image);
    res.json({ success: true });
  })
);

module.exports = router;
