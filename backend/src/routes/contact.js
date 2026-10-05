const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post(
  "/",
  asyncHandler(async (req, res) => {
    // public endpoint for submitting messages
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }
    
    const { data, error } = await supabase.from("contact_messages").insert({
      name, email, subject, message, status: 'unread'
    }).select().single();
    
    if (error) return res.status(500).json({ success: false, message: "Failed to send message" });
    res.json({ success: true, message: "Message sent successfully" });
  })
);

router.get(
  "/",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    if (error) return res.status(500).json({ success: false, message: error.message });
    res.json({ success: true, data });
  })
);

router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const { data, error } = await supabase.from("contact_messages").update({ status }).eq("id", req.params.id).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    res.json({ success: true, data });
  })
);

router.delete(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { error } = await supabase.from("contact_messages").delete().eq("id", req.params.id);
    if (error) return res.status(500).json({ success: false, message: error.message });
    res.json({ success: true });
  })
);

module.exports = router;
