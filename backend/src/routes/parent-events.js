const express = require("express");
const { requireToken } = require("../middleware/auth");
const { createClient } = require("@supabase/supabase-js");

const router = express.Router();
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

// Get all parent events (public)
router.get("/", async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from("parent_events")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// Get single parent event (public)
router.get("/:idOrSlug", async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let query = supabase.from("parent_events").select("*");

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(idOrSlug)) {
      query = query.eq("id", idOrSlug);
    } else {
      query = query.eq("slug", idOrSlug);
    }

    const { data, error } = await query.single();
    if (error) throw error;

    // Fetch child events
    const { data: children, error: childError } = await supabase.from("events")
      .select("*, event_category:event_categories(*)")
      .eq("parent_event_id", data.id)
      .in("event_status", ["published", "registration_open", "registration_closed", "completed"])
      .order("display_order", { ascending: true });

    if (!childError && children) {
      data.children = children;
    }

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// Create parent event (Admin)
router.post("/", requireToken, async (req, res, next) => {
  try {
    const { title, slug, image } = req.body;
    const { data, error } = await supabase
      .from("parent_events")
      .insert([{ title, slug, image }])
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, data, message: "Parent Event created successfully." });
  } catch (error) {
    next(error);
  }
});

// Update parent event (Admin)
router.put("/:id", requireToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, slug, image } = req.body;
    
    const { data, error } = await supabase
      .from("parent_events")
      .update({ title, slug, image, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, data, message: "Parent Event updated successfully." });
  } catch (error) {
    next(error);
  }
});

// Delete parent event (Admin)
router.delete("/:id", requireToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check for existing child events
    const { data: children, error: checkError } = await supabase
      .from("events")
      .select("id")
      .eq("parent_event_id", id)
      .limit(1);
      
    if (checkError) throw checkError;
    
    if (children && children.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: "You cannot delete this Parent Event while it contains Events. Move or remove its child Events first." 
      });
    }

    const { error } = await supabase
      .from("parent_events")
      .delete()
      .eq("id", id);

    if (error) throw error;
    res.json({ success: true, message: "Parent Event deleted successfully." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
