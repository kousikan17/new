const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken, optionalAuth } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

// Get all categories (Public / Admin)
// Admin sees all, Public sees only active ones (if we do public filtering)
// The instructions state: "Also provide the public category endpoint if necessary: GET /api/public/event-categories OR reuse a safe GET endpoint"
// We'll just allow GET to be public (or conditionally return active for public)
router.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    let query = supabase.from("event_categories").select("*").order("display_order", { ascending: true }).order("name", { ascending: true });
    
    const isAdmin = !!req.admin;
    if (!isAdmin) {
        query = query.eq("is_active", true);
    }

    const { data, error } = await query;
    if (error) return res.status(500).json({ success: false, message: error.message });

    res.json({ success: true, data });
  })
);

// Get single category
router.get(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const { data, error } = await supabase.from("event_categories").select("*").eq("id", req.params.id).single();
    if (error) return res.status(404).json({ success: false, message: "Category not found" });
    res.json({ success: true, data });
  })
);

// Create category
router.post(
  "/",
  requireToken,
  asyncHandler(async (req, res) => {
    let { name, description, is_active, display_order } = req.body;
    
    name = (name || "").trim();
    if (!name) return res.status(400).json({ success: false, message: "Name is required" });
    
    let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    
    // Prevent duplicate slug
    const { data: existing } = await supabase.from("event_categories").select("id").eq("slug", slug).single();
    if (existing) {
        slug = slug + "-" + Date.now();
    }
    
    display_order = parseInt(display_order, 10);
    if (isNaN(display_order) || display_order < 0) return res.status(400).json({ success: false, message: "Invalid display_order" });
    
    is_active = is_active === undefined ? true : !!is_active;

    const { data, error } = await supabase.from("event_categories").insert({
        name, slug, description, is_active, display_order
    }).select().single();
    
    if (error) return res.status(500).json({ success: false, message: error.message });
    
    res.json({ success: true, data });
  })
);

// Update category
router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    let { name, description, is_active, display_order } = req.body;
    const updates = { updated_at: new Date().toISOString() };
    
    if (name !== undefined) {
        name = name.trim();
        if (!name) return res.status(400).json({ success: false, message: "Name is required" });
        updates.name = name;
        
        let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const { data: existing } = await supabase.from("event_categories").select("id").eq("slug", slug).neq("id", req.params.id).single();
        if (existing) slug = slug + "-" + Date.now();
        updates.slug = slug;
    }
    
    if (description !== undefined) updates.description = description;
    if (is_active !== undefined) updates.is_active = !!is_active;
    if (display_order !== undefined) {
        display_order = parseInt(display_order, 10);
        if (isNaN(display_order) || display_order < 0) return res.status(400).json({ success: false, message: "Invalid display_order" });
        updates.display_order = display_order;
    }

    const { data, error } = await supabase.from("event_categories").update(updates).eq("id", req.params.id).select().single();
    if (error) return res.status(500).json({ success: false, message: error.message });
    
    res.json({ success: true, data });
  })
);

// Delete category
router.delete(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    // Check if events reference it
    const { count, error: countErr } = await supabase.from("events").select("id", { count: "exact", head: true }).eq("category_id", req.params.id);
    if (countErr) return res.status(500).json({ success: false, message: countErr.message });
    if (count > 0) {
        return res.status(409).json({ 
            success: false, 
            message: "This category is assigned to existing events. Reassign those events before deleting the category." 
        });
    }

    const { error } = await supabase.from("event_categories").delete().eq("id", req.params.id);
    if (error) return res.status(500).json({ success: false, message: error.message });
    
    res.json({ success: true });
  })
);

module.exports = router;
