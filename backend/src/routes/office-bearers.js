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
    let query = supabase.from("office_bearers").select("*").order("display_order", { ascending: true }).order("created_at", { ascending: true });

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
    const { data, error } = await supabase.from("office_bearers").insert(req.body).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });

    res.json({ success: true, data });
  })
);

router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { id, ...updates } = req.body;
    updates.updated_at = new Date().toISOString();
    
    const { data: oldRecord } = await supabase.from("office_bearers").select("profile_image").eq("id", req.params.id).single();
    const { data, error } = await supabase.from("office_bearers").update(updates).eq("id", req.params.id).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    if (oldRecord && oldRecord.profile_image && updates.profile_image && oldRecord.profile_image !== updates.profile_image) {
      await deleteStorageFile(oldRecord.profile_image);
    }
    res.json({ success: true, data });
  })
);

router.delete(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data: oldRecord } = await supabase.from("office_bearers").select("profile_image").eq("id", req.params.id).single();

    const { error } = await supabase.from("office_bearers").delete().eq("id", req.params.id);
    if (error) return res.status(500).json({ success: false, message: error.message });

    if (oldRecord && oldRecord.profile_image) {
      await deleteStorageFile(oldRecord.profile_image);
    }

    res.json({ success: true });
  })
);

module.exports = router;
