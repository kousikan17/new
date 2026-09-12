const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;

if (!APPS_SCRIPT_URL) {
  throw new Error("APPS_SCRIPT_URL is not set. Copy backend/.env.example to backend/.env and fill it in.");
}

/**
 * Node's native `fetch` (undici) is used deliberately instead of axios.
 * Apps Script Web Apps respond to POST with a 302 redirect to a
 * script.googleusercontent.com "echo" URL; axios-based Node clients have been
 * verified (empirically, against this exact deployment) to follow that
 * redirect incorrectly and read back doGet's fallback response instead of the
 * real result. Native fetch and real browsers both follow it correctly.
 */
async function callGet(action, params = {}) {
  const url = new URL(APPS_SCRIPT_URL);
  url.searchParams.set("action", action);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
  }
  const res = await fetch(url.toString());
  return res.json();
}

async function callPost(action, body = {}, token) {
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    // text/plain avoids a CORS preflight against Apps Script, which does not
    // implement OPTIONS — the body is still a valid JSON string.
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action, token: token || undefined, ...body }),
  });
  return res.json();
}

module.exports = { callGet, callPost };
