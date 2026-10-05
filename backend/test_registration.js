const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const API_URL = 'http://127.0.0.1:5051/api';

async function run() {
  console.log("--- STARTING REGISTRATION REGRESSION TEST ---");

  // Create Parent
  const { data: parent } = await supabase.from('events').insert({
    title: 'Hackathon Parent',
    slug: 'hackathon-parent-' + Date.now(),
    event_status: 'published',
    category: null,
    registration_enabled: false
  }).select().single();

  // Create Child
  const { data: child } = await supabase.from('events').insert({
    title: 'App Dev Hackathon',
    slug: 'app-dev-hackathon-' + Date.now(),
    event_status: 'registration_open',
    category: parent.id, // Parent link
    registration_enabled: true,
    registration_type: 'individual'
  }).select().single();

  console.log("Created Child Event:", child.title);

  // Register for Child
  try {
    const regRes = await axios.post(`${API_URL}/registrations`, {
      event_id: child.id,
      student_name: 'Test Reg',
      email: `test-${Date.now()}@test.com`,
      registration_type: 'individual'
    });
    console.log("✅ Registration on child event successful:", regRes.data.success);
    
    // Check if it's in DB
    const { data: regs } = await supabase.from('event_registrations').select('*').eq('event_id', child.id);
    if (regs && regs.length === 1) {
      console.log("✅ Registration saved to DB under child event id:", child.id);
    } else {
      console.log("❌ Registration missing in DB");
    }
  } catch (err) {
    console.error("❌ Registration failed:", err.response?.data || err.message);
  }

  // Cleanup
  console.log("\n--- CLEANUP ---");
  await supabase.from('event_registrations').delete().eq('event_id', child.id);
  await supabase.from('events').delete().eq('id', child.id);
  await supabase.from('events').delete().eq('id', parent.id);
  console.log("Test data removed.");
}

run();
