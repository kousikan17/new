const express = require("express");
const { supabase } = require("../lib/supabase");
const { requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.get(
  "/",
  requireToken,
  asyncHandler(async (req, res) => {
    // Collect stats from Supabase
    const queries = [
      supabase.from('events').select('id', { count: 'exact', head: true }),
      supabase.from('events').select('id', { count: 'exact', head: true }).eq('event_status', 'published'),
      supabase.from('events').select('id', { count: 'exact', head: true }).in('event_status', ['published', 'registration_open']),
      supabase.from('faculty').select('id', { count: 'exact', head: true }),
      supabase.from('office_bearers').select('id', { count: 'exact', head: true }),
      supabase.from('event_registrations').select('id', { count: 'exact', head: true }),
      supabase.from('gallery').select('id', { count: 'exact', head: true }),
      supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'unread'),
    ];

    const results = await Promise.all(queries);
    
    // Check for errors
    const errorResult = results.find(r => r.error);
    if (errorResult) {
      return res.status(500).json({ success: false, message: errorResult.error.message });
    }

    // Recent items
    const { data: recentEvents } = await supabase.from('events').select('id, title, event_status, created_at').order('created_at', { ascending: false }).limit(5);
    const { data: recentRegistrations } = await supabase.from('event_registrations').select('id, student_name, event_id, registered_at, events(title)').order('registered_at', { ascending: false }).limit(5);
    
    res.json({
      success: true,
      data: {
        stats: {
          totalEvents: results[0].count || 0,
          publishedEvents: results[1].count || 0,
          upcomingEvents: results[2].count || 0,
          totalFaculty: results[3].count || 0,
          totalOfficeBearers: results[4].count || 0,
          totalRegistrations: results[5].count || 0,
          totalGalleryItems: results[6].count || 0,
          unreadMessages: results[7].count || 0,
        },
        recentEvents: recentEvents || [],
        recentRegistrations: recentRegistrations || []
      }
    });
  })
);

module.exports = router;
