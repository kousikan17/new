const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken, optionalAuth } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { deleteStorageFile } = require("../lib/storage");

const router = express.Router();

function sanitizeGalleryPayload(body) {
  const payload = {};
  if (body.title !== undefined) payload.title = String(body.title || "").trim() || null;
  if (body.image_url !== undefined || body.imageUrl !== undefined || body.image !== undefined) {
    payload.image_url = (body.image_url ?? body.imageUrl ?? body.image) || null;
  }
  if (body.event_id !== undefined) payload.event_id = body.event_id || null;
  if (body.category !== undefined) payload.category = body.category || null;
  if (body.display_order !== undefined) payload.display_order = Number(body.display_order) || 0;
  if (body.active !== undefined) payload.active = Boolean(body.active);
  return payload;
}

router.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    let query = supabase.from("gallery").select("*, events (title, slug)").order("display_order", { ascending: true }).order("created_at", { ascending: false });

    const isAdmin = !!req.admin;
    if (!isAdmin) {
      query = query.eq("active", true);
    }

    if (req.query.event_id) {
      query = query.eq("event_id", req.query.event_id);
    }

    if (req.query.category && req.query.category !== "All") {
      query = query.eq("category", req.query.category);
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
    const payload = sanitizeGalleryPayload(req.body);
    if (!payload.image_url) return res.status(400).json({ success: false, message: "Image URL is required." });
    const { data, error } = await supabase.from("gallery").insert(payload).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    res.json({ success: true, data });
  })
);

router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const updates = sanitizeGalleryPayload(req.body);
    
    const { data: oldRecord } = await supabase.from("gallery").select("image_url").eq("id", req.params.id).single();
    
    const { data, error } = await supabase.from("gallery").update(updates).eq("id", req.params.id).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    
    if (oldRecord && oldRecord.image_url && updates.image_url !== undefined && oldRecord.image_url !== updates.image_url) {
      await deleteStorageFile(oldRecord.image_url);
    }
    
    res.json({ success: true, data });
  })
);

router.delete(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: oldRecord } = await supabase.from("gallery").select("image_url").eq("id", req.params.id).single();

    const { error } = await supabase.from("gallery").delete().eq("id", req.params.id);
    if (error) return res.status(500).json({ success: false, message: error.message });

    if (oldRecord && oldRecord.image_url) {
      await deleteStorageFile(oldRecord.image_url);
    }

    res.json({ success: true });
  })
);

module.exports = router;
