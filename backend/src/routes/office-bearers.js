const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken, optionalAuth } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const { deleteStorageFile } = require("../lib/storage");

const ALLOWED_OB_FIELDS = [
  "full_name",
  "department",
  "academic_year",
  "position_id",
  "position_title",
  "email",
  "phone",
  "bio",
  "profile_image",
  "linkedin",
  "instagram",
  "github",
  "active",
  "display_order",
];

function sanitizeOfficeBearerPayload(body) {
  const payload = {};
  for (const key of ALLOWED_OB_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      payload[key] = body[key];
    }
  }
  if (Object.prototype.hasOwnProperty.call(payload, "position_id") && payload.position_id === "") {
    payload.position_id = null;
  }
  if (Object.prototype.hasOwnProperty.call(payload, "display_order")) {
    payload.display_order = Number(payload.display_order) || 0;
  }
  if (Object.prototype.hasOwnProperty.call(payload, "active")) {
    payload.active = Boolean(payload.active);
  }
  return payload;
}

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
    const payload = sanitizeOfficeBearerPayload(req.body);
    if (!payload.full_name) return res.status(400).json({ success: false, message: "Full name is required." });
    const { data, error } = await supabase.from("office_bearers").insert(payload).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });

    res.json({ success: true, data });
  })
);

router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const updates = sanitizeOfficeBearerPayload(req.body);
    updates.updated_at = new Date().toISOString();
    
    const { data: oldRecord } = await supabase.from("office_bearers").select("profile_image").eq("id", req.params.id).single();
    const { data, error } = await supabase.from("office_bearers").update(updates).eq("id", req.params.id).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    if (oldRecord && oldRecord.profile_image && updates.profile_image !== undefined && oldRecord.profile_image !== updates.profile_image) {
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
