
const dns = require("node:dns");

// Google Apps Script redirects to script.googleusercontent.com. Prefer IPv4
// because the local Node runtime can otherwise select an unreachable IPv6
// route and report a misleading fetch timeout.
dns.setDefaultResultOrder("ipv4first");

const APPS_SCRIPT_TIMEOUT_MS = 15000;

async function postOnce(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    redirect: "follow",
    signal: AbortSignal.timeout(APPS_SCRIPT_TIMEOUT_MS),
    body: JSON.stringify(body),
  });

  const rawText = await response.text();
  let parsed = null;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    const preview = rawText.replace(/\s+/g, " ").slice(0, 180);
    const err = new Error(
      `Apps Script returned non-JSON response (HTTP ${response.status}). Check deployment URL (/exec) and "Who has access: Anyone". Body: ${preview}`
    );
    err.status = response.status;
    err.retryable = response.status >= 500 || response.status === 429;
    throw err;
  }

  if (!response.ok) {
    const err = new Error(parsed?.message || `Apps Script HTTP ${response.status}`);
    err.status = response.status;
    err.retryable = response.status >= 500 || response.status === 429;
    throw err;
  }

  return parsed;
}

async function syncToAppsScript(action, payload, { retries = 1 } = {}) {
  const url = String(process.env.APPS_SCRIPT_URL || "").trim();
  const secret = String(process.env.APPS_SCRIPT_SECRET || "").trim();

  if (!url) {
    console.warn(`[AppsScript] APPS_SCRIPT_URL not configured. Skipping ${action}.`);
    return { attempted: false, success: false, message: "APPS_SCRIPT_URL not configured" };
  }

  if (!secret) {
    console.warn(`[AppsScript] APPS_SCRIPT_SECRET not configured. Skipping ${action}.`);
    return { attempted: false, success: false, message: "APPS_SCRIPT_SECRET not configured" };
  }

  const spreadsheetId = String(process.env.SPREADSHEET_ID || "").trim();
  const enrichedPayload = spreadsheetId && payload && typeof payload === "object" && !Array.isArray(payload)
    ? { spreadsheet_id: spreadsheetId, ...payload }
    : payload;

  const body = { action, secret, payload: enrichedPayload };
  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const result = await postOnce(url, body);
      if (!result || typeof result !== "object") {
        return { attempted: true, success: false, message: "Invalid empty response from Apps Script." };
      }
      if (!result.success) {
        console.error(`[AppsScript] ${action} rejected:`, result.message || "Unknown error");
      }
      return { attempted: true, ...result };
    } catch (err) {
      lastError = err;
      const shouldRetry = attempt < retries && (err.retryable !== false);
      console.error(`[AppsScript] ${action} attempt ${attempt + 1} failed:`, err.message);
      if (shouldRetry) {
        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
      }
    }
  }

  return {
    attempted: true,
    success: false,
    message: lastError?.message || "Apps Script request failed.",
  };
}

module.exports = { syncToAppsScript };
