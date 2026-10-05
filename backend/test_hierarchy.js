const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const API_URL = 'http://127.0.0.1:5051/api';

async function run() {
  console.log("--- STARTING HIERARCHY TEST ---");

  // 1. Create a Category
  const { data: cat, error: catErr } = await supabase.from('event_categories').insert({
    name: 'Technical Test',
    slug: 'technical-test-' + Date.now()
  }).select().single();
  
  if (catErr) { console.error("Category creation failed", catErr); return; }
  console.log("Created Category:", cat.name);

  // 2. Create Parent Event
  const { data: parent, error: pErr } = await supabase.from('events').insert({
    title: 'KEC Quantum Test',
    slug: 'kec-quantum-test-' + Date.now(),
    event_status: 'published',
    category: null,
    category_id: null
  }).select().single();

  if (pErr) { console.error("Parent creation failed", pErr); return; }
  console.log("Created Parent Event:", parent.title);

  // 3. Create Child Event
  const { data: child, error: cErr } = await supabase.from('events').insert({
    title: 'Project Presentation Test',
    slug: 'project-presentation-test-' + Date.now(),
    event_status: 'published',
    category: parent.id, // Using category field as parent_event_id
    category_id: cat.id
  }).select().single();

  if (cErr) { console.error("Child creation failed", cErr); return; }
  console.log("Created Child Event:", child.title);

  console.log("\n--- RUNNING API TESTS ---");
  
  try {
    // 4. GET /api/events
    const allRes = await axios.get(`${API_URL}/events`);
    const allEvents = allRes.data.data;
    const parentInList = allEvents.find(e => e.id === parent.id);
    const childInList = allEvents.find(e => e.id === child.id);

    if (parentInList) console.log("✅ Parent event is present in GET /events");
    else console.log("❌ Parent event missing in GET /events");

    if (!childInList) console.log("✅ Child event is correctly hidden from GET /events");
    else console.log("❌ Child event is incorrectly visible in GET /events");

    // 5. GET /api/events/:slug
    const detailRes = await axios.get(`${API_URL}/events/${parent.slug}`);
    const detailData = detailRes.data.data;

    if (detailData.id === parent.id) console.log("✅ Parent detail fetched successfully");
    
    if (detailData.children && detailData.children.length === 1 && detailData.children[0].id === child.id) {
       console.log("✅ Child event correctly nested inside Parent detail response");
       console.log("✅ Child category name:", detailData.children[0].event_category?.name);
    } else {
       console.log("❌ Child event missing from Parent detail response", detailData.children);
    }

  } catch (err) {
    console.error("API request failed:", err.message);
  }

  // Cleanup
  console.log("\n--- CLEANUP ---");
  await supabase.from('events').delete().eq('id', child.id);
  await supabase.from('events').delete().eq('id', parent.id);
  await supabase.from('event_categories').delete().eq('id', cat.id);
  console.log("Test data removed.");
}

run();
