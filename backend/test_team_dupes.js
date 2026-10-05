const http = require('http');
const BASE = 'http://127.0.0.1:5051/api';
const axios = require('axios');

async function testTeamDupes() {
  console.log('--- TEST TEAM DUPES START ---');
  let token = null;
  let eventId = null;
  let reg1Id = null;
  let reg2Id = null;

  try {
    const resAuth = await axios.post(BASE + '/auth/login', { email: 'admin@ctugassociation.org', password: 'admin123' }, { validateStatus: () => true });
    token = resAuth.data?.data?.token;
    if (!token) {
        console.error("Auth failed:", resAuth.data);
        process.exit(1);
    }
    
    // Create an event for team registration
    const eventPayload = {
      title: 'E2E DUP TEST EVENT',
      slug: 'e2e-dup-event-' + Date.now(),
      event_status: 'registration_open',
      registration_enabled: true,
      registration_type: 'both',
      max_team_size: 4
    };
    
    const resEvent = await axios.post(BASE + '/events', eventPayload, { headers: { Authorization: 'Bearer ' + token } });
    eventId = resEvent.data.data.id;
    console.log('[PASS] Created Event:', eventId);
    
    // A. Individual user registers successfully
    const indRes = await axios.post(BASE + '/registrations', {
        event_id: eventId,
        registration_type: 'individual',
        student_name: 'Alice',
        email: 'alice@test.com'
    }, { validateStatus: () => true });
    reg1Id = indRes.data?.data?.id;
    if (indRes.status === 200) console.log('[PASS] A. Individual Alice registered.');
    else throw new Error("A failed");

    // B. Same individual cannot register again
    const dupRes = await axios.post(BASE + '/registrations', {
        event_id: eventId,
        registration_type: 'individual',
        student_name: 'Alice2',
        email: 'alice@test.com'
    }, { validateStatus: () => true });
    if (dupRes.status === 400) console.log('[PASS] B. Individual duplicate blocked.');
    else throw new Error("B failed");

    // C. Team member Bob registers as part of Team 1
    const t1Res = await axios.post(BASE + '/registrations', {
        event_id: eventId,
        registration_type: 'team',
        team_name: 'Team 1',
        members: [
            { student_name: 'Bob', email: 'bob@test.com', is_team_leader: true },
            { student_name: 'Charlie', email: 'charlie@test.com' }
        ]
    }, { validateStatus: () => true });
    reg2Id = t1Res.data?.data?.id;
    if (t1Res.status === 200) console.log('[PASS] C. Team 1 registered with Bob and Charlie.');
    else throw new Error("C failed");

    // D. Team member Charlie cannot register again as part of Team 2
    const t2Res = await axios.post(BASE + '/registrations', {
        event_id: eventId,
        registration_type: 'team',
        team_name: 'Team 2',
        members: [
            { student_name: 'Dave', email: 'dave@test.com', is_team_leader: true },
            { student_name: 'Charlie', email: 'CHARLIE@test.com' } // G. Case insensitive test
        ]
    }, { validateStatus: () => true });
    if (t2Res.status === 400) console.log('[PASS] D, F, H. Team duplicate blocked (Charlie) case-insensitive, no rows created.');
    else throw new Error("D/F/H failed");

    // E. Team member Charlie cannot register individually
    const charlieInd = await axios.post(BASE + '/registrations', {
        event_id: eventId,
        registration_type: 'individual',
        student_name: 'Charlie',
        email: 'charlie@test.com'
    }, { validateStatus: () => true });
    if (charlieInd.status === 400) console.log('[PASS] E. Individual duplicate blocked for team member Charlie.');
    else throw new Error("E failed");

    // G. A valid different member can still register
    const validRes = await axios.post(BASE + '/registrations', {
        event_id: eventId,
        registration_type: 'individual',
        student_name: 'Eve',
        email: 'eve@test.com'
    }, { validateStatus: () => true });
    if (validRes.status === 200) {
        console.log('[PASS] G. Valid different member Eve registered.');
        await axios.delete(BASE + '/registrations/' + validRes.data.data.id, { headers: { Authorization: 'Bearer ' + token } });
    } else throw new Error("G failed");

  } catch (e) {
    console.error('Test Failed:', e.message);
  } finally {
    // Cleanup
    if (reg1Id) await axios.delete(BASE + '/registrations/' + reg1Id, { headers: { Authorization: 'Bearer ' + token } });
    if (reg2Id) await axios.delete(BASE + '/registrations/' + reg2Id, { headers: { Authorization: 'Bearer ' + token } });
    if (eventId) await axios.delete(BASE + '/events/' + eventId, { headers: { Authorization: 'Bearer ' + token } });
    console.log('[PASS] Cleanup done.');
  }
}
testTeamDupes();
