
const dns = require("node:dns");

// Google Apps Script redirects to script.googleusercontent.com. Prefer IPv4
// because the local Node runtime can otherwise select an unreachable IPv6
// route and report a misleading fetch timeout.
dns.setDefaultResultOrder("ipv4first");

async function syncToAppsScript(action, payload) {
  if (!process.env.APPS_SCRIPT_URL) {
    console.warn("APPS_SCRIPT_URL not configured. Skipping Apps Script sync.");
    return { success: false, message: "APPS_SCRIPT_URL not configured" };
  }
  
  try {
    const response = await fetch(process.env.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        secret: process.env.APPS_SCRIPT_SECRET,
        payload
      })
    });
    const result = await response.json();
    return result;
  } catch (err) {
    console.error("Apps Script sync failed:", err);
    return { success: false, message: err.message };
  }
}

module.exports = { syncToAppsScript };
