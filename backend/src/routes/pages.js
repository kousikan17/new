const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken, optionalAuth } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { deleteStorageFile } = require("../lib/storage");

const router = express.Router();

function sanitizePagePayload(body) {
  const payload = {};
  if (body.slug !== undefined) payload.slug = String(body.slug).trim();
  if (body.heading !== undefined || body.title !== undefined) {
    payload.heading = (body.heading !== undefined ? body.heading : body.title) ?? null;
  }
  if (body.subtitle !== undefined) payload.subtitle = body.subtitle ?? null;
  if (body.description !== undefined) payload.description = body.description ?? null;
  if (body.image !== undefined || body.imageUrl !== undefined) {
    payload.image = (body.image !== undefined ? body.image : body.imageUrl) || null;
  }
  if (body.cta_text !== undefined || body.buttonText !== undefined) {
    payload.cta_text = (body.cta_text !== undefined ? body.cta_text : body.buttonText) || null;
  }
  if (body.cta_url !== undefined || body.buttonUrl !== undefined) {
    payload.cta_url = (body.cta_url !== undefined ? body.cta_url : body.buttonUrl) || null;
  }
  if (body.active !== undefined) payload.active = Boolean(body.active);
  if (body.display_order !== undefined) payload.display_order = Number(body.display_order) || 0;
  return payload;
}

router.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    let query = supabase.from("pages").select("*").order("display_order", { ascending: true });

    const isAdmin = !!req.admin;
    if (!isAdmin) {
      query = query.eq("active", true);
    }
    
    if (req.query.slug) {
      query = query.eq("slug", req.query.slug);
      const { data, error } = await query.maybeSingle();
      if (error) return res.status(500).json({ success: false, message: error.message });
      return res.json({ success: true, data: data ? [data] : [] }); // Keep array format for frontend backwards compatibility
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
    const payload = sanitizePagePayload(req.body);
    const { data, error } = await supabase.from("pages").insert(payload).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    res.json({ success: true, data });
  })
);

router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const updates = sanitizePagePayload(req.body);
    updates.updated_at = new Date().toISOString();

    const { data: oldRecord } = await supabase.from("pages").select("image").eq("id", req.params.id).single();
    const { data, error } = await supabase.from("pages").update(updates).eq("id", req.params.id).select().single();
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
    const { error } = await supabase.from("pages").delete().eq("id", req.params.id);
    if (error) return res.status(500).json({ success: false, message: error.message });
    res.json({ success: true });
  })
);

module.exports = router;
