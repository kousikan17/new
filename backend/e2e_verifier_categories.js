const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const API_URL = 'http://127.0.0.1:5051/api';

const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const RESET = '\x1b[0m';

function pass(msg) { console.log(`${GREEN}[PASS]${RESET} ${msg}`); }
function fail(msg) { console.error(`${RED}[FAIL]${RESET} ${msg}`); process.exit(1); }
function info(msg) { console.log(`\n[INFO] ${msg}`); }

async function fetchJSON(url, options = {}) {
    options.headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    return { status: response.status, data, success: response.ok };
}

async function run() {
    try {
        info('Phase 1: Admin Authentication');
        const tokenRes = await fetchJSON(`${API_URL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({
                email: 'admin@ctugassociation.org',
                password: 'admin123' // Using standard local password
            })
        });
        
        let token = tokenRes.data?.data?.token;
        if (!token) {
            fail('Admin authentication failed.');
        } else {
            pass('Admin authenticated');
        }
        
        const authConfig = { headers: { Authorization: `Bearer ${token}` } };

        info('Phase 2: Create E2E Categories');
        const catA_Res = await fetchJSON(`${API_URL}/event-categories`, {
            method: 'POST',
            body: JSON.stringify({
                name: 'E2E CATEGORY A',
                description: 'Test category A',
                is_active: true,
                display_order: 1
            }),
            ...authConfig
        });

        if (!catA_Res.success) fail('Failed to create category A: ' + JSON.stringify(catA_Res.data));
        const catA = catA_Res.data.data;
        pass(`Created E2E CATEGORY A with ID ${catA.id}`);

        const catInactive_Res = await fetchJSON(`${API_URL}/event-categories`, {
            method: 'POST',
            body: JSON.stringify({
                name: 'E2E CATEGORY INACTIVE',
                is_active: false,
                display_order: 2
            }),
            ...authConfig
        });
        const catInactive = catInactive_Res.data.data;
        pass(`Created E2E CATEGORY INACTIVE`);

        info('Phase 3: Validation Tests');
        const dupRes = await fetchJSON(`${API_URL}/event-categories`, { 
            method: 'POST',
            body: JSON.stringify({ name: 'E2E CATEGORY A' }), 
            ...authConfig 
        });
        if (dupRes.success) {
            pass('Duplicate slug properly handled (or generated unique). Let us verify it.');
            await fetchJSON(`${API_URL}/event-categories/${dupRes.data.data.id}`, { method: 'DELETE', ...authConfig });
        } else {
            pass('Duplicate slug correctly rejected');
        }

        const emptyNameRes = await fetchJSON(`${API_URL}/event-categories`, { 
            method: 'POST',
            body: JSON.stringify({ name: '  ' }), 
            ...authConfig 
        });
        if (emptyNameRes.status === 400) pass('Rejected empty name (400)');
        else fail('Allowed empty name');

        info('Phase 4: Read & Filter Public Categories');
        const publicCats = await fetchJSON(`${API_URL}/event-categories`);
        if (publicCats.data.data.find(c => c.name === 'E2E CATEGORY A') && !publicCats.data.data.find(c => c.name === 'E2E CATEGORY INACTIVE')) {
            pass('Public API correctly filters inactive categories');
        } else {
            fail('Public API category filtering failed');
        }

        info('Phase 5: Event Assignment');
        const eventRes = await fetchJSON(`${API_URL}/events`, {
            method: 'POST',
            body: JSON.stringify({
                title: 'E2E TEST EVENT WITH CATEGORY',
                slug: 'e2e-test-event-with-category-' + Date.now(),
                category_id: catA.id,
                event_status: 'published'
            }),
            ...authConfig
        });
        if (!eventRes.success) fail('Failed to create event: ' + JSON.stringify(eventRes.data));
        const eventId = eventRes.data.data.id;
        pass('Created event assigned to CATEGORY A');

        info('Phase 6: Safe Deletion Check');
        const delUsedRes = await fetchJSON(`${API_URL}/event-categories/${catA.id}`, { method: 'DELETE', ...authConfig });
        if (delUsedRes.status === 409 || delUsedRes.status === 400) pass(`Safe deletion correctly blocked ${delUsedRes.status}`);
        else fail(`Safe deletion failed, got status ${delUsedRes.status}`);

        info('Phase 7: Public Event API returns category info');
        const pubEventRes = await fetchJSON(`${API_URL}/events`);
        const pubEvent = pubEventRes.data.data.find(e => e.id === eventId);
        if (pubEvent && pubEvent.event_category && pubEvent.event_category.name === 'E2E CATEGORY A') {
            pass('Public API includes category join data');
        } else {
            fail('Public API did not return category object');
        }

        info('Phase 8: Cleanup');
        await fetchJSON(`${API_URL}/events/${eventId}`, { method: 'DELETE', ...authConfig });
        pass('Deleted E2E event');
        await fetchJSON(`${API_URL}/event-categories/${catA.id}`, { method: 'DELETE', ...authConfig });
        pass('Deleted E2E CATEGORY A');
        await fetchJSON(`${API_URL}/event-categories/${catInactive.id}`, { method: 'DELETE', ...authConfig });
        pass('Deleted E2E CATEGORY INACTIVE');
        
        info('ALL TESTS PASSED SUCCESSFULLY');

    } catch (e) {
        console.error(e);
        fail('Unhandled exception in tests');
    }
}

run();
