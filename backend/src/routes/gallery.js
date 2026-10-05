const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken, optionalAuth } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { deleteStorageFile } = require("../lib/storage");

const router = express.Router();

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

    const { data, error } = await query;
    if (error) return res.status(500).json({ success: false, message: error.message });

    res.json({ success: true, data });
  })
);

router.post(
  "/",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data, error } = await supabase.from("gallery").insert(req.body).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    res.json({ success: true, data });
  })
);

router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { id, ...updates } = req.body;
    
    const { data: oldRecord } = await supabase.from("gallery").select("image_url").eq("id", req.params.id).single();
    
    const { data, error } = await supabase.from("gallery").update(updates).eq("id", req.params.id).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    
    if (oldRecord && oldRecord.image_url && updates.image_url && oldRecord.image_url !== updates.image_url) {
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
