/**
 * CTUG Association — Unified Apps Script API
 * -------------------------------------------
 * Single Web App backing the ENTIRE CTUG website: public content reads,
 * admin authentication + CRUD, contact messages, and event registration.
 *
 * ONE spreadsheet, multiple tabs:
 *   Events | Team | Activities | Achievements | Gallery
 *   ContactMessages | Registrations | Admins
 *
 * Registration logic (validation, duplicate protection, REG-YYYY-NNNNN ID
 * generation) is preserved byte-for-byte from the original implementation —
 * see registerAction_() — only wrapped in the new action dispatcher.
 *
 * Setup — Script Properties (Project Settings -> Script Properties):
 *   SPREADSHEET_ID      -> the ID of the CTUG spreadsheet
 *   ADMIN_TOKEN_SECRET   -> long random string used to sign admin session tokens
 *
 * Deploy -> New deployment -> Web app, Execute as: Me, Who has access: Anyone.
 * Copy the /exec URL into backend/.env's APPS_SCRIPT_URL — this Web App is
 * called only by the Express backend (backend/), never directly by the React
 * frontend.
 *
 * Also requires the Drive API scope (used by uploadImage_/deleteImage_ for
 * image storage) — Apps Script will prompt for this authorization the first
 * time you redeploy after pulling in the image-upload code.
 *
 * See README.md ("Google Apps Script setup") for full step-by-step instructions.
 */

// =====================================================================
// CONFIG / SHEET SCHEMA
// =====================================================================

const SHEETS = {
  EVENTS: "Events",
  TEAM: "Team",
  ACTIVITIES: "Activities",
  ACHIEVEMENTS: "Achievements",
  GALLERY: "Gallery",
  CONTACT: "ContactMessages",
  REGISTRATIONS: "Registrations",
  ADMINS: "Admins",
  PAGES: "Pages",
};

const SCHEMA = {
  // `displayOrder` appended (see getOrCreateSheet_ for how additive schema
  // changes are applied safely to an already-populated sheet).
  Events: ["id", "title", "slug", "description", "shortDescription", "date", "time", "venue", "category", "imageUrl", "registrationEnabled", "featured", "status", "rules", "coordinators", "createdAt", "updatedAt", "displayOrder"],
  Team: ["id", "name", "position", "department", "year", "imageUrl", "bio", "linkedin", "instagram", "github", "displayOrder", "active", "createdAt", "updatedAt"],
  // `date` appended.
  Activities: ["id", "title", "description", "imageUrl", "category", "icon", "displayOrder", "active", "createdAt", "updatedAt", "date"],
  // `date`, `award`, `position`, `team` appended (kept alongside the
  // original `year`/`category` rather than replacing them, so existing
  // seeded achievements and the public AchievementCard component — which
  // already reads year/category — keep working unchanged).
  Achievements: ["id", "title", "description", "year", "imageUrl", "category", "featured", "displayOrder", "active", "createdAt", "updatedAt", "date", "award", "position", "team"],
  Gallery: ["id", "title", "imageUrl", "description", "category", "eventId", "displayOrder", "active", "createdAt"],
  ContactMessages: ["id", "name", "email", "phone", "subject", "message", "isRead", "createdAt"],
  // Registrations schema is intentionally unchanged from the original
  // implementation — do not rename these headers.
  Registrations: ["Registration ID", "Name", "Email", "Phone", "Department", "Year", "Event ID", "Event Name", "Registration Date"],
  Admins: ["email", "passwordHash", "name", "role", "active", "createdAt"],
  // One row per public page section (id = a fixed page key like "home").
  Pages: ["id", "title", "subtitle", "description", "imageUrl", "buttonText", "buttonUrl", "active", "displayOrder", "updatedAt"],
};

const PAGE_KEYS = ["home", "about", "contact", "events", "activities", "team", "achievements", "gallery"];

const ID_PREFIX = {
  Events: "EVT",
  Team: "TEM",
  Activities: "ACT",
  Achievements: "ACH",
  Gallery: "GAL",
  ContactMessages: "MSG",
};

// =====================================================================
// CORE HELPERS
// =====================================================================

function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  return {
    spreadsheetId: props.getProperty("SPREADSHEET_ID"),
    adminTokenSecret: props.getProperty("ADMIN_TOKEN_SECRET"),
  };
}

function getSpreadsheet_() {
  const { spreadsheetId } = getConfig_();
  if (!spreadsheetId) throw new Error("SPREADSHEET_ID script property is not configured.");
  return SpreadsheetApp.openById(spreadsheetId);
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function ok_(data) {
  return jsonResponse_(Object.assign({ success: true }, data));
}

function fail_(message) {
  return jsonResponse_({ success: false, message: String(message) });
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function isValidPhone_(phone) {
  return /^[0-9+\-\s()]{7,15}$/.test(String(phone || "").trim());
}

/**
 * Returns the sheet for `name`, creating it with the correct header row if
 * missing.
 *
 * Schema evolution is handled in two ways:
 *  - If the sheet's EXISTING header is an exact prefix of the current SCHEMA
 *    (i.e. we only ADDED new trailing columns, like `displayOrder`), the
 *    header row is simply extended in place. Existing rows keep all their
 *    data; the new columns just read back as blank until populated. This is
 *    the common case when the CMS gains new fields over time.
 *  - If the existing header is NOT a prefix match (a genuinely incompatible
 *    legacy schema, e.g. the old 3-column registration-count Events sheet),
 *    the sheet is renamed to a timestamped backup instead of being
 *    overwritten, and a fresh sheet is created — no data is ever silently
 *    destroyed either way.
 */
function getOrCreateSheet_(ss, name) {
  const headers = SCHEMA[name];
  let sheet = ss.getSheetByName(name);

  if (sheet) {
    const lastCol = Math.max(1, sheet.getLastColumn());
    const existingHeader = sheet.getRange(1, 1, 1, lastCol).getValues()[0].filter((h) => h !== "");
    const isPrefixMatch = existingHeader.every((h, i) => headers[i] === h);

    if (isPrefixMatch && existingHeader.length <= headers.length) {
      if (existingHeader.length < headers.length) {
        const missing = headers.slice(existingHeader.length);
        sheet.getRange(1, existingHeader.length + 1, 1, missing.length).setValues([missing]);
        sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
      }
    } else {
      const backupName = `${name}_legacy_${new Date().getTime()}`;
      sheet.setName(backupName);
      sheet = null;
    }
  }

  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function nextId_(entityName) {
  return withLock_(() => {
    const props = PropertiesService.getScriptProperties();
    const key = `ID_COUNTER_${entityName}`;
    const current = Number(props.getProperty(key) || "0") + 1;
    props.setProperty(key, String(current));
    return `${ID_PREFIX[entityName]}${String(current).padStart(3, "0")}`;
  });
}

// ---- Generic row <-> object mapping (used by Events/Team/Activities/
// Achievements/Gallery/ContactMessages — NOT Registrations, which keeps its
// original fixed-column handling untouched) ----

function readAll_(sheetName) {
  const ss = getSpreadsheet_();
  const sheet = getOrCreateSheet_(ss, sheetName);
  const headers = SCHEMA[sheetName];
  const data = sheet.getDataRange().getValues();
  const rows = [];
  for (let r = 1; r < data.length; r++) {
    const row = data[r];
    if (row.every((c) => c === "")) continue;
    const obj = { _row: r + 1 };
    headers.forEach((h, i) => (obj[h] = row[i]));
    rows.push(obj);
  }
  return { sheet, rows };
}

function findById_(sheetName, id) {
  const { sheet, rows } = readAll_(sheetName);
  const match = rows.find((r) => String(r.id) === String(id));
  return { sheet, row: match || null };
}

function writeRow_(sheet, headers, obj) {
  return headers.map((h) => (obj[h] === undefined || obj[h] === null ? "" : obj[h]));
}

function normalizeBool_(v) {
  return v === true || v === "TRUE" || v === "true";
}

// =====================================================================
// PASSWORD HASHING + ADMIN TOKENS
// (SHA-256 + per-user salt via Apps Script's Utilities service — bcrypt is
// not available in the Apps Script runtime, so this is the practical
// equivalent: a salted, one-way digest. Never logged, never returned to
// the client.)
// =====================================================================

function randomSalt_() {
  return Utilities.getUuid().replace(/-/g, "");
}

function sha256Hex_(text) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8);
  return bytes.map((b) => ((b < 0 ? b + 256 : b).toString(16).padStart(2, "0"))).join("");
}

function hashPassword_(password, salt) {
  return sha256Hex_(`${salt}:${password}`);
}

function makePasswordHash_(password) {
  const salt = randomSalt_();
  return `${salt}$${hashPassword_(password, salt)}`;
}

function verifyPassword_(password, storedHash) {
  const [salt, hash] = String(storedHash || "").split("$");
  if (!salt || !hash) return false;
  return hashPassword_(password, salt) === hash;
}

function base64UrlEncode_(str) {
  return Utilities.base64EncodeWebSafe(str).replace(/=+$/, "");
}
function base64UrlDecode_(str) {
  return Utilities.newBlob(Utilities.base64DecodeWebSafe(str)).getDataAsString();
}

function signToken_(payload) {
  const { adminTokenSecret } = getConfig_();
  const body = base64UrlEncode_(JSON.stringify(payload));
  const sigBytes = Utilities.computeHmacSha256Signature(body, adminTokenSecret);
  const sig = sigBytes.map((b) => ((b < 0 ? b + 256 : b).toString(16).padStart(2, "0"))).join("");
  return `${body}.${sig}`;
}

function generateAdminToken_(admin) {
  const payload = {
    email: admin.email,
    name: admin.name,
    role: admin.role,
    exp: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
  };
  return signToken_(payload);
}

/** Verifies a token's signature + expiry, then re-checks the admin is still
 * active in the sheet (so deactivating an admin revokes existing sessions
 * within one request). Returns the admin record or null. */
function verifyAdminToken_(token) {
  try {
    const [body, sig] = String(token || "").split(".");
    if (!body || !sig) return null;
    const expected = signToken_(JSON.parse(base64UrlDecode_(body))).split(".")[1];
    if (expected !== sig) return null;
    const payload = JSON.parse(base64UrlDecode_(body));
    if (!payload.exp || payload.exp < Date.now()) return null;

    const { rows } = readAll_(SHEETS.ADMINS);
    const admin = rows.find((r) => String(r.email).toLowerCase() === String(payload.email).toLowerCase());
    if (!admin || !normalizeBool_(admin.active)) return null;
    return { email: admin.email, name: admin.name, role: admin.role };
  } catch (err) {
    return null;
  }
}

function requireAdmin_(body) {
  const admin = verifyAdminToken_(body && body.token);
  if (!admin) throw new AuthError_("Not authorized. Please log in again.");
  return admin;
}

function AuthError_(message) {
  this.message = message;
  this.isAuthError = true;
}
AuthError_.prototype = Object.create(Error.prototype);

// =====================================================================
// doGet — PUBLIC READ-ONLY CONTENT API
// ?action=getEvents|getEvent|getTeam|getActivities|getAchievements|getGallery
// =====================================================================

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    switch (params.action) {
      case "getEvents":
        return ok_({ events: publicEvents_(params.category) });
      case "getEvent":
        return getEventAction_(params);
      case "getTeam":
        return ok_({ team: publicTeam_() });
      case "getActivities":
        return ok_({ activities: publicActivities_(params.category) });
      case "getAchievements":
        return ok_({ achievements: publicAchievements_() });
      case "getGallery":
        return ok_({ gallery: publicGallery_(params.category) });
      case "getPages":
        return ok_({ pages: publicPages_() });
      default:
        return fail_("Unknown action.");
    }
  } catch (err) {
    return fail_("Request failed. Please try again later.");
  }
}

function eventPublicShape_(r) {
  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    description: r.description,
    shortDescription: r.shortDescription,
    date: r.date,
    time: r.time,
    venue: r.venue,
    category: r.category,
    image: r.imageUrl || null,
    registrationEnabled: normalizeBool_(r.registrationEnabled),
    featured: normalizeBool_(r.featured),
    rules: r.rules || null,
    coordinators: r.coordinators || null,
  };
}

function publicEvents_(category) {
  const { rows } = readAll_(SHEETS.EVENTS);
  return rows
    .filter((r) => String(r.status) === "published")
    .filter((r) => !category || category === "All" || r.category === category)
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0) || new Date(b.date) - new Date(a.date))
    .map(eventPublicShape_);
}

function getEventAction_(params) {
  const { rows } = readAll_(SHEETS.EVENTS);
  const match = rows.find((r) => (params.slug && r.slug === params.slug) || (params.id && String(r.id) === String(params.id)));
  if (!match || String(match.status) !== "published") return fail_("Event not found.");
  return ok_({ event: eventPublicShape_(match) });
}

function publicTeam_() {
  const { rows } = readAll_(SHEETS.TEAM);
  return rows
    .filter((r) => normalizeBool_(r.active))
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0))
    .map((r) => ({
      id: r.id,
      name: r.name,
      position: r.position,
      department: r.department || null,
      year: r.year || null,
      image: r.imageUrl || null,
      bio: r.bio || null,
      linkedin: r.linkedin || null,
      instagram: r.instagram || null,
      github: r.github || null,
      order: Number(r.displayOrder || 0),
    }));
}

function publicActivities_(category) {
  const { rows } = readAll_(SHEETS.ACTIVITIES);
  return rows
    .filter((r) => normalizeBool_(r.active))
    .filter((r) => !category || category === "All" || r.category === category)
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0))
    .map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: r.category,
      image: r.imageUrl || null,
      icon: r.icon || null,
      date: r.date || null,
    }));
}

function publicAchievements_() {
  const { rows } = readAll_(SHEETS.ACHIEVEMENTS);
  return rows
    .filter((r) => normalizeBool_(r.active))
    .sort((a, b) => Number(b.year) - Number(a.year) || Number(a.displayOrder || 0) - Number(b.displayOrder || 0))
    .map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      year: Number(r.year),
      category: r.category,
      image: r.imageUrl || null,
      featured: normalizeBool_(r.featured),
      date: r.date || null,
      award: r.award || null,
      position: r.position || null,
      team: r.team || null,
    }));
}

function publicGallery_(category) {
  const { rows } = readAll_(SHEETS.GALLERY);
  return rows
    .filter((r) => normalizeBool_(r.active))
    .filter((r) => !category || category === "All" || r.category === category)
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0))
    .map((r) => ({
      id: r.id,
      title: r.title,
      image: r.imageUrl,
      category: r.category,
      eventId: r.eventId || null,
    }));
}

// =====================================================================
// doPost — REGISTRATION, CONTACT, ADMIN AUTH + CRUD
// Body is always JSON: { action, token?, ...fields }
// Sent by the frontend as Content-Type: text/plain to avoid a CORS
// preflight (Apps Script Web Apps do not implement OPTIONS).
// =====================================================================

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) return fail_("Missing request body.");
    const body = JSON.parse(e.postData.contents);
    const action = body.action || "register"; // legacy clients omit `action` for registration

    switch (action) {
      // ---- Public ----
      case "register":
        return registerAction_(body);
      case "submitContact":
        return submitContactAction_(body);
      case "adminLogin":
        return adminLoginAction_(body);
      case "createInitialAdmin":
        return createInitialAdminAction_(body);
      case "getMe":
        return ok_({ admin: requireAdmin_(body) });

      // ---- Admin: Events ----
      case "listEvents":
        return requireAdminThen_(body, () => ok_({ events: adminListEvents_() }));
      case "createEvent":
        return requireAdminThen_(body, () => createEvent_(body));
      case "updateEvent":
        return requireAdminThen_(body, () => updateEvent_(body));
      case "deleteEvent":
        return requireAdminThen_(body, () => deleteEntity_(SHEETS.EVENTS, body.id));

      // ---- Admin: Team ----
      case "listTeam":
        return requireAdminThen_(body, () => ok_({ team: adminListTeam_() }));
      case "createTeam":
        return requireAdminThen_(body, () => createTeam_(body));
      case "updateTeam":
        return requireAdminThen_(body, () => updateTeam_(body));
      case "deleteTeam":
        return requireAdminThen_(body, () => deleteEntity_(SHEETS.TEAM, body.id));

      // ---- Admin: Activities ----
      case "listActivities":
        return requireAdminThen_(body, () => ok_({ activities: adminListActivities_() }));
      case "createActivity":
        return requireAdminThen_(body, () => createActivity_(body));
      case "updateActivity":
        return requireAdminThen_(body, () => updateActivity_(body));
      case "deleteActivity":
        return requireAdminThen_(body, () => deleteEntity_(SHEETS.ACTIVITIES, body.id));

      // ---- Admin: Achievements ----
      case "listAchievements":
        return requireAdminThen_(body, () => ok_({ achievements: adminListAchievements_() }));
      case "createAchievement":
        return requireAdminThen_(body, () => createAchievement_(body));
      case "updateAchievement":
        return requireAdminThen_(body, () => updateAchievement_(body));
      case "deleteAchievement":
        return requireAdminThen_(body, () => deleteEntity_(SHEETS.ACHIEVEMENTS, body.id));

      // ---- Admin: Gallery ----
      case "listGallery":
        return requireAdminThen_(body, () => ok_({ gallery: adminListGallery_() }));
      case "createGalleryItem":
        return requireAdminThen_(body, () => createGalleryItem_(body));
      case "updateGalleryItem":
        return requireAdminThen_(body, () => updateGalleryItem_(body));
      case "deleteGalleryItem":
        return requireAdminThen_(body, () => deleteEntity_(SHEETS.GALLERY, body.id));

      // ---- Admin: Contact messages ----
      case "getContactMessages":
        return requireAdminThen_(body, () => ok_({ messages: adminListMessages_() }));
      case "markContactMessage":
        return requireAdminThen_(body, () => markContactMessage_(body));
      case "deleteContactMessage":
        return requireAdminThen_(body, () => deleteEntity_(SHEETS.CONTACT, body.id));

      // ---- Admin: dashboard + registrations ----
      case "getDashboardStats":
        return requireAdminThen_(body, () => ok_(dashboardStats_()));
      case "getRegistrationSummary":
        return requireAdminThen_(body, () => ok_(registrationSummary_()));
      case "seedInitialContent":
        return requireAdminThen_(body, () => seedInitialContent_());

      // ---- Admin: page content (website CMS) ----
      case "getPagesAdmin":
        return requireAdminThen_(body, () => ok_({ pages: adminListPages_() }));
      case "updatePage":
        return requireAdminThen_(body, () => updatePage_(body));

      // ---- Admin: image upload (Google Drive) ----
      case "uploadImage":
        return requireAdminThen_(body, () => uploadImage_(body));
      case "deleteImage":
        return requireAdminThen_(body, () => deleteImage_(body));

      default:
        return fail_("Unknown action.");
    }
  } catch (err) {
    if (err && err.isAuthError) return fail_(err.message);
    return fail_("Request failed. Please try again later.");
  }
}

function requireAdminThen_(body, fn) {
  requireAdmin_(body);
  return fn();
}

// =====================================================================
// REGISTRATION — preserved exactly from the original implementation
// =====================================================================

function findDuplicateRegistration_(sheet, email, eventId) {
  const data = sheet.getDataRange().getValues();
  const normalizedEmail = String(email).trim().toLowerCase();
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const rowEmail = String(row[2] || "").trim().toLowerCase();
    const rowEventId = String(row[6] || "").trim();
    if (rowEmail === normalizedEmail && rowEventId === String(eventId).trim()) return true;
  }
  return false;
}

function generateRegistrationId_(year) {
  return withLock_(() => {
    const props = PropertiesService.getScriptProperties();
    const key = `REG_COUNTER_${year}`;
    const current = Number(props.getProperty(key) || "0") + 1;
    props.setProperty(key, String(current));
    return `REG-${year}-${String(current).padStart(5, "0")}`;
  });
}

function registerAction_(body) {
  const { name, email, phone, department, year, eventId, eventName } = body;

  if (!name || !email || !phone || !department || !year || !eventId || !eventName) {
    return fail_("All fields are required.");
  }
  if (!isValidEmail_(email)) return fail_("Please provide a valid email address.");
  if (!isValidPhone_(phone)) return fail_("Please provide a valid phone number.");

  const ss = getSpreadsheet_();
  const registrationsSheet = getOrCreateSheet_(ss, SHEETS.REGISTRATIONS);

  if (findDuplicateRegistration_(registrationsSheet, email, eventId)) {
    return fail_("You are already registered for this event.");
  }

  const now = new Date();
  const registrationId = generateRegistrationId_(now.getFullYear());

  withLock_(() => {
    registrationsSheet.appendRow([
      registrationId,
      String(name).trim(),
      String(email).trim(),
      String(phone).trim(),
      String(department).trim(),
      String(year).trim(),
      String(eventId).trim(),
      String(eventName).trim(),
      now.toISOString(),
    ]);
  });

  return ok_({ message: "Registration successful", registrationId });
}

function registrationSummary_() {
  const ss = getSpreadsheet_();
  const regSheet = getOrCreateSheet_(ss, SHEETS.REGISTRATIONS);
  const regData = regSheet.getDataRange().getValues().slice(1).filter((r) => r[0]);

  const { rows: events } = readAll_(SHEETS.EVENTS);
  const eventNameById = {};
  events.forEach((ev) => (eventNameById[ev.id] = ev.title));

  const counts = {};
  regData.forEach((row) => {
    const eventId = String(row[6] || "");
    if (!counts[eventId]) counts[eventId] = { eventId, eventName: eventNameById[eventId] || row[7], count: 0 };
    counts[eventId].count += 1;
  });

  const recent = regData
    .slice(-10)
    .reverse()
    .map((row) => ({ registrationId: row[0], name: row[1], eventId: row[6], eventName: row[7], date: row[8] }));

  return {
    total: regData.length,
    perEvent: Object.values(counts).sort((a, b) => b.count - a.count),
    recent,
    all: regData.map((row) => ({
      registrationId: row[0],
      name: row[1],
      email: row[2],
      phone: row[3],
      department: row[4],
      year: row[5],
      eventId: row[6],
      eventName: row[7],
      date: row[8],
    })),
  };
}

// =====================================================================
// CONTACT MESSAGES
// =====================================================================

function submitContactAction_(body) {
  const { name, email, phone, subject, message } = body;
  if (!name || !email || !subject || !message) return fail_("Name, email, subject and message are required.");
  if (!isValidEmail_(email)) return fail_("Please provide a valid email address.");

  const ss = getSpreadsheet_();
  const sheet = getOrCreateSheet_(ss, SHEETS.CONTACT);
  const id = nextId_("ContactMessages");
  const now = new Date().toISOString();

  withLock_(() => {
    sheet.appendRow(writeRow_(sheet, SCHEMA.ContactMessages, { id, name, email, phone: phone || "", subject, message, isRead: false, createdAt: now }));
  });

  return ok_({ message: "Thank you for reaching out. We will get back to you soon.", id });
}

function adminListMessages_() {
  const { rows } = readAll_(SHEETS.CONTACT);
  return rows
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((r) => ({ id: r.id, name: r.name, email: r.email, phone: r.phone || null, subject: r.subject, message: r.message, isRead: normalizeBool_(r.isRead), createdAt: r.createdAt }));
}

function markContactMessage_(body) {
  const { sheet, row } = findById_(SHEETS.CONTACT, body.id);
  if (!row) return fail_("Message not found.");
  const isRead = body.isRead !== undefined ? !!body.isRead : true;
  sheet.getRange(row._row, SCHEMA.ContactMessages.indexOf("isRead") + 1).setValue(isRead);
  return ok_({ message: "Updated" });
}

// =====================================================================
// EVENTS CRUD (admin)
// =====================================================================

function adminListEvents_() {
  const { rows } = readAll_(SHEETS.EVENTS);
  return rows
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0) || new Date(b.date) - new Date(a.date))
    .map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      description: r.description,
      shortDescription: r.shortDescription,
      date: r.date,
      time: r.time,
      venue: r.venue,
      category: r.category,
      image: r.imageUrl || null,
      registrationEnabled: normalizeBool_(r.registrationEnabled),
      featured: normalizeBool_(r.featured),
      status: r.status,
      active: String(r.status) === "published",
      rules: r.rules || "",
      coordinators: r.coordinators || "",
      displayOrder: Number(r.displayOrder || 0),
    }));
}

function slugify_(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function uniqueSlug_(rows, title, excludeId) {
  const base = slugify_(title);
  let slug = base;
  let i = 1;
  while (rows.some((r) => r.slug === slug && String(r.id) !== String(excludeId))) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

/**
 * The "time" field is a free-text label ("10:00 AM"), not a real time value —
 * but Google Sheets auto-detects and silently coerces strings that look like
 * times into a time serial (which reads back as a bogus 1899-12-30 Date).
 * Forcing the cell to plain-text format BEFORE the value is written prevents
 * that coercion. Must be called before setValue/setValues, not after —
 * changing format afterwards does not un-coerce an already-converted cell.
 */
function protectTimeColumn_(sheet, rowIndex) {
  const col = SCHEMA.Events.indexOf("time") + 1;
  sheet.getRange(rowIndex, col).setNumberFormat("@");
}

function createEvent_(body) {
  const { title, description, shortDescription, date, time, venue, category } = body;
  if (!title || !description || !shortDescription || !date || !time || !venue || !category) {
    return fail_("Missing required event fields.");
  }
  const ss = getSpreadsheet_();
  const sheet = getOrCreateSheet_(ss, SHEETS.EVENTS);
  const { rows } = readAll_(SHEETS.EVENTS);
  const now = new Date().toISOString();
  const id = nextId_("Events");

  const obj = {
    id,
    title,
    slug: uniqueSlug_(rows, title),
    description,
    shortDescription,
    date,
    time,
    venue,
    category,
    imageUrl: body.imageUrl || "",
    registrationEnabled: !!body.registrationEnabled,
    featured: !!body.featured,
    status: body.status || "draft",
    rules: body.rules || "",
    coordinators: body.coordinators || "",
    createdAt: now,
    updatedAt: now,
    displayOrder: body.displayOrder !== undefined ? Number(body.displayOrder) : rows.length,
  };

  withLock_(() => {
    const rowIndex = sheet.getLastRow() + 1;
    protectTimeColumn_(sheet, rowIndex);
    sheet.getRange(rowIndex, 1, 1, SCHEMA.Events.length).setValues([writeRow_(sheet, SCHEMA.Events, obj)]);
  });
  return ok_({ message: "Event created", event: obj });
}

function updateEvent_(body) {
  const { sheet, row } = findById_(SHEETS.EVENTS, body.id);
  if (!row) return fail_("Event not found.");
  const { rows } = readAll_(SHEETS.EVENTS);

  const updated = Object.assign({}, row);
  ["title", "description", "shortDescription", "date", "time", "venue", "category", "rules", "coordinators", "status"].forEach((k) => {
    if (body[k] !== undefined) updated[k] = body[k];
  });
  if (body.imageUrl !== undefined) updated.imageUrl = body.imageUrl;
  if (body.registrationEnabled !== undefined) updated.registrationEnabled = !!body.registrationEnabled;
  if (body.featured !== undefined) updated.featured = !!body.featured;
  if (body.displayOrder !== undefined) updated.displayOrder = Number(body.displayOrder);
  if (body.title && body.title !== row.title) updated.slug = uniqueSlug_(rows, body.title, body.id);
  updated.updatedAt = new Date().toISOString();

  withLock_(() => {
    protectTimeColumn_(sheet, row._row);
    sheet.getRange(row._row, 1, 1, SCHEMA.Events.length).setValues([writeRow_(sheet, SCHEMA.Events, updated)]);
  });
  return ok_({ message: "Event updated", event: updated });
}

// =====================================================================
// GENERIC DELETE (hard delete — matches the original Prisma behavior)
// =====================================================================

function deleteEntity_(sheetName, id) {
  const { sheet, row } = findById_(sheetName, id);
  if (!row) return fail_("Record not found.");
  withLock_(() => sheet.deleteRow(row._row));
  return ok_({ message: "Deleted" });
}

// =====================================================================
// TEAM CRUD (admin)
// =====================================================================

function adminListTeam_() {
  const { rows } = readAll_(SHEETS.TEAM);
  return rows
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0))
    .map((r) => ({
      id: r.id,
      name: r.name,
      position: r.position,
      department: r.department || "",
      year: r.year || "",
      image: r.imageUrl || null,
      bio: r.bio || "",
      linkedin: r.linkedin || "",
      instagram: r.instagram || "",
      github: r.github || "",
      order: Number(r.displayOrder || 0),
      active: normalizeBool_(r.active),
    }));
}

function createTeam_(body) {
  if (!body.name || !body.position) return fail_("Name and position are required.");
  const ss = getSpreadsheet_();
  const sheet = getOrCreateSheet_(ss, SHEETS.TEAM);
  const now = new Date().toISOString();
  const obj = {
    id: nextId_("Team"),
    name: body.name,
    position: body.position,
    department: body.department || "",
    year: body.year || "",
    imageUrl: body.imageUrl || "",
    bio: body.bio || "",
    linkedin: body.linkedin || "",
    instagram: body.instagram || "",
    github: body.github || "",
    displayOrder: Number(body.order || 0),
    active: body.active !== undefined ? !!body.active : true,
    createdAt: now,
    updatedAt: now,
  };
  withLock_(() => sheet.appendRow(writeRow_(sheet, SCHEMA.Team, obj)));
  return ok_({ message: "Team member added", member: obj });
}

function updateTeam_(body) {
  const { sheet, row } = findById_(SHEETS.TEAM, body.id);
  if (!row) return fail_("Team member not found.");
  const updated = Object.assign({}, row);
  ["name", "position", "department", "year", "bio", "linkedin", "instagram", "github"].forEach((k) => {
    if (body[k] !== undefined) updated[k] = body[k];
  });
  if (body.imageUrl !== undefined) updated.imageUrl = body.imageUrl;
  if (body.order !== undefined) updated.displayOrder = Number(body.order);
  if (body.active !== undefined) updated.active = !!body.active;
  updated.updatedAt = new Date().toISOString();
  withLock_(() => sheet.getRange(row._row, 1, 1, SCHEMA.Team.length).setValues([writeRow_(sheet, SCHEMA.Team, updated)]));
  return ok_({ message: "Team member updated", member: updated });
}

// =====================================================================
// ACTIVITIES CRUD (admin)
// =====================================================================

function adminListActivities_() {
  const { rows } = readAll_(SHEETS.ACTIVITIES);
  return rows
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0))
    .map((r) => ({ id: r.id, title: r.title, description: r.description, category: r.category, image: r.imageUrl || null, icon: r.icon || "", date: r.date || "", order: Number(r.displayOrder || 0), active: normalizeBool_(r.active) }));
}

function createActivity_(body) {
  if (!body.title || !body.description || !body.category) return fail_("Title, description and category are required.");
  const ss = getSpreadsheet_();
  const sheet = getOrCreateSheet_(ss, SHEETS.ACTIVITIES);
  const now = new Date().toISOString();
  const obj = {
    id: nextId_("Activities"),
    title: body.title,
    description: body.description,
    imageUrl: body.imageUrl || "",
    category: body.category,
    icon: body.icon || "",
    displayOrder: Number(body.order || 0),
    active: body.active !== undefined ? !!body.active : true,
    createdAt: now,
    updatedAt: now,
    date: body.date || "",
  };
  withLock_(() => sheet.appendRow(writeRow_(sheet, SCHEMA.Activities, obj)));
  return ok_({ message: "Activity created", activity: obj });
}

function updateActivity_(body) {
  const { sheet, row } = findById_(SHEETS.ACTIVITIES, body.id);
  if (!row) return fail_("Activity not found.");
  const updated = Object.assign({}, row);
  ["title", "description", "category", "icon", "date"].forEach((k) => {
    if (body[k] !== undefined) updated[k] = body[k];
  });
  if (body.imageUrl !== undefined) updated.imageUrl = body.imageUrl;
  if (body.order !== undefined) updated.displayOrder = Number(body.order);
  if (body.active !== undefined) updated.active = !!body.active;
  updated.updatedAt = new Date().toISOString();
  withLock_(() => sheet.getRange(row._row, 1, 1, SCHEMA.Activities.length).setValues([writeRow_(sheet, SCHEMA.Activities, updated)]));
  return ok_({ message: "Activity updated", activity: updated });
}

// =====================================================================
// ACHIEVEMENTS CRUD (admin)
// =====================================================================

function adminListAchievements_() {
  const { rows } = readAll_(SHEETS.ACHIEVEMENTS);
  return rows
    .sort((a, b) => Number(b.year) - Number(a.year))
    .map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      year: Number(r.year),
      category: r.category,
      image: r.imageUrl || null,
      featured: normalizeBool_(r.featured),
      order: Number(r.displayOrder || 0),
      active: normalizeBool_(r.active),
      date: r.date || "",
      award: r.award || "",
      position: r.position || "",
      team: r.team || "",
    }));
}

function createAchievement_(body) {
  if (!body.title || !body.description || !body.year || !body.category) return fail_("Title, description, year and category are required.");
  const ss = getSpreadsheet_();
  const sheet = getOrCreateSheet_(ss, SHEETS.ACHIEVEMENTS);
  const now = new Date().toISOString();
  const obj = {
    id: nextId_("Achievements"),
    title: body.title,
    description: body.description,
    year: Number(body.year),
    imageUrl: body.imageUrl || "",
    category: body.category,
    featured: !!body.featured,
    displayOrder: Number(body.order || 0),
    active: body.active !== undefined ? !!body.active : true,
    createdAt: now,
    updatedAt: now,
    date: body.date || "",
    award: body.award || "",
    position: body.position || "",
    team: body.team || "",
  };
  withLock_(() => sheet.appendRow(writeRow_(sheet, SCHEMA.Achievements, obj)));
  return ok_({ message: "Achievement created", achievement: obj });
}

function updateAchievement_(body) {
  const { sheet, row } = findById_(SHEETS.ACHIEVEMENTS, body.id);
  if (!row) return fail_("Achievement not found.");
  const updated = Object.assign({}, row);
  ["title", "description", "category", "date", "award", "position", "team"].forEach((k) => {
    if (body[k] !== undefined) updated[k] = body[k];
  });
  if (body.year !== undefined) updated.year = Number(body.year);
  if (body.imageUrl !== undefined) updated.imageUrl = body.imageUrl;
  if (body.featured !== undefined) updated.featured = !!body.featured;
  if (body.order !== undefined) updated.displayOrder = Number(body.order);
  if (body.active !== undefined) updated.active = !!body.active;
  updated.updatedAt = new Date().toISOString();
  withLock_(() => sheet.getRange(row._row, 1, 1, SCHEMA.Achievements.length).setValues([writeRow_(sheet, SCHEMA.Achievements, updated)]));
  return ok_({ message: "Achievement updated", achievement: updated });
}

// =====================================================================
// GALLERY CRUD (admin)
// =====================================================================

function adminListGallery_() {
  const { rows } = readAll_(SHEETS.GALLERY);
  return rows
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0))
    .map((r) => ({ id: r.id, title: r.title, image: r.imageUrl, description: r.description || "", category: r.category, eventId: r.eventId || "", active: normalizeBool_(r.active) }));
}

function createGalleryItem_(body) {
  if (!body.title || !body.category || !body.imageUrl) return fail_("Title, category and image URL are required.");
  const ss = getSpreadsheet_();
  const sheet = getOrCreateSheet_(ss, SHEETS.GALLERY);
  const now = new Date().toISOString();
  const obj = {
    id: nextId_("Gallery"),
    title: body.title,
    imageUrl: body.imageUrl,
    description: body.description || "",
    category: body.category,
    eventId: body.eventId || "",
    displayOrder: Number(body.order || 0),
    active: body.active !== undefined ? !!body.active : true,
    createdAt: now,
  };
  withLock_(() => sheet.appendRow(writeRow_(sheet, SCHEMA.Gallery, obj)));
  return ok_({ message: "Gallery item uploaded", item: obj });
}

function updateGalleryItem_(body) {
  const { sheet, row } = findById_(SHEETS.GALLERY, body.id);
  if (!row) return fail_("Gallery item not found.");
  const updated = Object.assign({}, row);
  ["title", "description", "category", "eventId"].forEach((k) => {
    if (body[k] !== undefined) updated[k] = body[k];
  });
  if (body.imageUrl !== undefined) updated.imageUrl = body.imageUrl;
  if (body.order !== undefined) updated.displayOrder = Number(body.order);
  if (body.active !== undefined) updated.active = !!body.active;
  withLock_(() => sheet.getRange(row._row, 1, 1, SCHEMA.Gallery.length).setValues([writeRow_(sheet, SCHEMA.Gallery, updated)]));
  return ok_({ message: "Gallery item updated", item: updated });
}

// =====================================================================
// ADMIN AUTH
// =====================================================================

function adminLoginAction_(body) {
  const { email, password } = body;
  if (!email || !password) return fail_("Email and password are required.");

  const { rows } = readAll_(SHEETS.ADMINS);
  const admin = rows.find((r) => String(r.email).toLowerCase() === String(email).trim().toLowerCase());
  if (!admin || !normalizeBool_(admin.active) || !verifyPassword_(password, admin.passwordHash)) {
    return fail_("Invalid credentials.");
  }

  const token = generateAdminToken_(admin);
  return ok_({ message: "Login successful", token, admin: { email: admin.email, name: admin.name, role: admin.role } });
}

/**
 * One-time bootstrap: creates the very first admin account. Only works while
 * the Admins sheet has zero rows, so it cannot be used to create rogue
 * additional admins once the site is set up — after that, admins must be
 * added directly in the Admins sheet (passwordHash via makePasswordHash_,
 * run from the Apps Script editor's console) by someone with spreadsheet
 * access.
 */
function createInitialAdminAction_(body) {
  const { email, password, name } = body;
  if (!email || !password || !name) return fail_("Name, email and password are required.");
  if (!isValidEmail_(email)) return fail_("Please provide a valid email address.");
  if (String(password).length < 8) return fail_("Password must be at least 8 characters.");

  const ss = getSpreadsheet_();
  const sheet = getOrCreateSheet_(ss, SHEETS.ADMINS);
  const { rows } = readAll_(SHEETS.ADMINS);
  if (rows.length > 0) return fail_("An admin account already exists. Bootstrap is disabled.");

  const obj = {
    email: String(email).trim().toLowerCase(),
    passwordHash: makePasswordHash_(password),
    name,
    role: "SUPER_ADMIN",
    active: true,
    createdAt: new Date().toISOString(),
  };
  withLock_(() => sheet.appendRow(writeRow_(sheet, SCHEMA.Admins, obj)));
  return ok_({ message: "Initial admin created. You can now log in." });
}

// =====================================================================
// DASHBOARD STATS
// =====================================================================

// =====================================================================
// ONE-TIME CONTENT SEED (admin-only; skips any sheet that already has
// rows, so it's safe to call more than once)
// =====================================================================

function seedInitialContent_() {
  const results = {};

  const { rows: existingEvents } = readAll_(SHEETS.EVENTS);
  if (existingEvents.length === 0) {
    const events = [
      { title: "CodeForge Hackathon", shortDescription: "24-hour build sprint for original software projects.", description: "CodeForge is our flagship 24-hour hackathon where teams design, build, and pitch an original software project. Mentors from industry and faculty will be available throughout, with prizes for the top three teams and a special award for best UI/UX.", date: "2026-10-18", time: "09:00 AM", venue: "Innovation Hall, Block C", category: "Hackathon", registrationEnabled: true, rules: "Teams of 2-4. Bring your own laptops. Original code only, no pre-built templates.", coordinators: "Aditi Rao, Rohan Mehta" },
      { title: "Intro to Cloud Computing Workshop", shortDescription: "Hands-on workshop covering AWS, Docker, and deployment basics.", description: "A beginner-friendly hands-on workshop covering the fundamentals of cloud computing, containerization with Docker, and deploying your first application to the cloud.", date: "2026-09-25", time: "02:00 PM", venue: "Seminar Hall 2", category: "Workshop", registrationEnabled: true, rules: "Open to all years. Bring a laptop with Docker Desktop installed.", coordinators: "Sneha Kulkarni" },
      { title: "Competitive Programming Contest", shortDescription: "Individual algorithmic contest across three difficulty divisions.", description: "A timed algorithmic problem-solving contest with three divisions based on experience level. Top performers earn certificates and qualify for the inter-college programming league.", date: "2026-10-05", time: "10:00 AM", venue: "Computer Lab 4", category: "Competition", registrationEnabled: true, rules: "Individual participation. Standard ICPC-style rules apply.", coordinators: "Karan Verma" },
      { title: "AI in Industry: Guest Seminar", shortDescription: "Industry panel on applied machine learning in production systems.", description: "A panel discussion with engineers and researchers from industry about how machine learning is applied in real production systems.", date: "2026-11-02", time: "11:30 AM", venue: "Main Auditorium", category: "Seminar", registrationEnabled: true, rules: "Open to all departments. Seats limited to auditorium capacity.", coordinators: "Priya Nair" },
      { title: "UI/UX Design Sprint", shortDescription: "Two-day design sprint focused on product thinking and prototyping.", description: "A two-day sprint teaching design thinking, wireframing, and interactive prototyping using modern design tools.", date: "2026-09-12", time: "10:00 AM", venue: "Design Studio, Block A", category: "Workshop", registrationEnabled: false, rules: "Teams of 2. Design tool accounts will be provided.", coordinators: "Ishaan Kapoor" },
      { title: "Capture The Flag: Cyber Security Challenge", shortDescription: "Jeopardy-style CTF covering web, crypto, and forensics challenges.", description: "A jeopardy-style capture-the-flag competition covering web exploitation, cryptography, reverse engineering, and digital forensics categories.", date: "2026-11-15", time: "09:30 AM", venue: "Cyber Lab, Block D", category: "Competition", registrationEnabled: true, rules: "Teams of up to 3. No attacking infrastructure outside the CTF platform.", coordinators: "Devansh Iyer" },
      { title: "Robotics & Embedded Systems Expo", shortDescription: "Showcase of student robotics projects with live demonstrations.", description: "An expo where student teams demonstrate robotics and embedded systems projects to peers, faculty, and visiting industry judges.", date: "2026-12-06", time: "10:00 AM", venue: "Exhibition Hall", category: "Technical", registrationEnabled: false, rules: "Open to registered project teams only.", coordinators: "Meera Joshi" },
      { title: "Freshers' Orientation & Welcome Meet", shortDescription: "Welcome event introducing new students to the association.", description: "An orientation session introducing first-year students to the association, its activities, and how to get involved.", date: "2026-08-20", time: "03:00 PM", venue: "Main Auditorium", category: "Seminar", registrationEnabled: false, rules: "Open to all first-year students.", coordinators: "Association Core Team" },
    ];
    events.forEach((e, i) => createEvent_(Object.assign({}, e, { status: "published", featured: i === 0, imageUrl: "" })));
    results.events = events.length;
  } else {
    results.events = "skipped (already has data)";
  }

  const { rows: existingTeam } = readAll_(SHEETS.TEAM);
  if (existingTeam.length === 0) {
    const team = [
      { name: "Dr. Ananya Sharma", position: "Faculty Coordinator", department: "Computer Science & Engineering", order: 1, bio: "Faculty coordinator guiding the association's technical direction and industry partnerships." },
      { name: "Rahul Deshmukh", position: "President", department: "Final Year, CSE", order: 2, bio: "Leads the association's strategy, events calendar, and represents the association to college administration." },
      { name: "Simran Kaur", position: "Vice President", department: "Final Year, CSE", order: 3, bio: "Oversees cross-team coordination and supports flagship event planning." },
      { name: "Arjun Patil", position: "Secretary", department: "Third Year, CSE", order: 4, bio: "Manages official communication, documentation, and meeting records." },
      { name: "Neha Gupta", position: "Joint Secretary", department: "Third Year, CSE", order: 5, bio: "Assists the secretary and coordinates between sub-teams during events." },
      { name: "Vikram Singh", position: "Technical Team Lead", department: "Third Year, CSE", order: 6, bio: "Leads the technical team responsible for hackathons and coding contests." },
      { name: "Ritika Bansal", position: "Event Coordinator", department: "Second Year, CSE", order: 7, bio: "Plans and executes logistics for workshops and seminars." },
      { name: "Aman Tripathi", position: "Event Coordinator", department: "Second Year, CSE", order: 8, bio: "Coordinates venue bookings, schedules, and speaker logistics." },
      { name: "Divya Menon", position: "Media Team Lead", department: "Third Year, CSE", order: 9, bio: "Leads photography, videography, and social media coverage of events." },
      { name: "Kabir Malhotra", position: "Media Team", department: "Second Year, CSE", order: 10, bio: "Handles graphic design and promotional content for the association." },
    ];
    team.forEach((t) => createTeam_(Object.assign({}, t, { active: true })));
    results.team = team.length;
  } else {
    results.team = "skipped (already has data)";
  }

  const { rows: existingActivities } = readAll_(SHEETS.ACTIVITIES);
  if (existingActivities.length === 0) {
    const activities = [
      { title: "Technical Workshops", description: "Hands-on sessions covering modern frameworks, tools, and engineering practices led by peers and faculty.", category: "Workshops", icon: "Wrench" },
      { title: "Guest Seminars", description: "Talks from industry professionals and researchers on emerging technology trends and career paths.", category: "Seminars", icon: "Presentation" },
      { title: "Hackathons", description: "Multi-hour build sprints where teams design and ship original software projects under time pressure.", category: "Hackathons", icon: "Rocket" },
      { title: "Coding Contests", description: "Timed algorithmic contests that sharpen problem solving and prepare students for technical interviews.", category: "Coding Events", icon: "Code2" },
      { title: "Technical Competitions", description: "Cross-disciplinary competitions spanning robotics, security, and applied engineering challenges.", category: "Technical Competitions", icon: "Trophy" },
      { title: "Industrial Visits", description: "Guided visits to technology companies and research labs to connect classroom learning with industry practice.", category: "Industrial Visits", icon: "Factory" },
    ];
    activities.forEach((a) => createActivity_(Object.assign({}, a, { active: true })));
    results.activities = activities.length;
  } else {
    results.activities = "skipped (already has data)";
  }

  const { rows: existingAchievements } = readAll_(SHEETS.ACHIEVEMENTS);
  if (existingAchievements.length === 0) {
    const achievements = [
      { title: "Winner, State-Level Hackathon", description: "Our team placed first among 40+ teams at the state-level inter-college hackathon.", year: 2025, category: "Hackathon", featured: true },
      { title: "Best Student Chapter Award", description: "Recognized as the best student technical association chapter in the region.", year: 2025, category: "Recognition", featured: false },
      { title: "Runner-Up, National Coding League", description: "Placed second in the national inter-college competitive programming league.", year: 2024, category: "Competitive Programming", featured: false },
      { title: "Published Research at Student Symposium", description: "Three members co-authored a paper presented at the regional student research symposium.", year: 2024, category: "Research", featured: false },
      { title: "1st Place, Cyber Security CTF Circuit", description: "Our CTF team won the regional capture-the-flag circuit finals.", year: 2023, category: "Cyber Security", featured: false },
      { title: "Excellence in Community Outreach", description: "Awarded for organizing free technical literacy workshops for local government schools.", year: 2023, category: "Outreach", featured: false },
    ];
    achievements.forEach((a) => createAchievement_(Object.assign({}, a, { active: true })));
    results.achievements = achievements.length;
  } else {
    results.achievements = "skipped (already has data)";
  }

  const { rows: existingGallery } = readAll_(SHEETS.GALLERY);
  if (existingGallery.length === 0) {
    const categories = ["Events", "Workshops", "Competitions", "Team", "Activities"];
    const colors = ["0F172A", "172033", "3E63DD", "22D3EE", "111827", "1E293B"];
    for (let i = 0; i < 12; i++) {
      createGalleryItem_({
        title: `Association Moment ${i + 1}`,
        category: categories[i % categories.length],
        imageUrl: `https://placehold.co/800x600/${colors[i % colors.length]}/FFFFFF?text=CTUG`,
        active: true,
      });
    }
    results.gallery = 12;
  } else {
    results.gallery = "skipped (already has data)";
  }

  return ok_({ message: "Seed complete", results });
}

function dashboardStats_() {
  const events = readAll_(SHEETS.EVENTS).rows;
  const team = readAll_(SHEETS.TEAM).rows;
  const activities = readAll_(SHEETS.ACTIVITIES).rows;
  const achievements = readAll_(SHEETS.ACHIEVEMENTS).rows;
  const gallery = readAll_(SHEETS.GALLERY).rows;
  const messages = readAll_(SHEETS.CONTACT).rows;
  const reg = registrationSummary_();

  const today = new Date(new Date().toDateString());
  // For Events, "status" (draft/published) is the active/inactive flag —
  // Activate/Deactivate in the admin UI toggles this same field, so there is
  // one on/off concept per event rather than two overlapping ones.
  const activeEvents = events.filter((e) => String(e.status) === "published");

  return {
    stats: {
      totalEvents: events.length,
      activeEvents: activeEvents.length,
      inactiveEvents: events.length - activeEvents.length,
      upcomingEvents: activeEvents.filter((e) => new Date(e.date) >= today).length,
      totalTeamMembers: team.length,
      activeTeamMembers: team.filter((t) => normalizeBool_(t.active)).length,
      teamMembers: team.filter((t) => normalizeBool_(t.active)).length,
      activities: activities.filter((a) => normalizeBool_(a.active)).length,
      totalActivities: activities.length,
      achievements: achievements.filter((a) => normalizeBool_(a.active)).length,
      totalAchievements: achievements.length,
      galleryImages: gallery.filter((g) => normalizeBool_(g.active)).length,
      totalGalleryImages: gallery.length,
      totalRegistrations: reg.total,
      unreadMessages: messages.filter((m) => !normalizeBool_(m.isRead)).length,
      totalMessages: messages.length,
    },
    registrations: { available: true, total: reg.total, perEvent: reg.perEvent, recent: reg.recent },
  };
}

// =====================================================================
// PAGES — website content CMS (Home/About/Contact/Events/Activities/
// Team/Achievements/Gallery hero & intro text, editable from the admin
// without touching React source or rebuilding the frontend)
// =====================================================================

function publicPages_() {
  const { rows } = readAll_(SHEETS.PAGES);
  const out = {};
  rows
    .filter((r) => normalizeBool_(r.active) || r.active === undefined || r.active === "")
    .forEach((r) => {
      out[r.id] = {
        title: r.title || "",
        subtitle: r.subtitle || "",
        description: r.description || "",
        image: r.imageUrl || null,
        buttonText: r.buttonText || "",
        buttonUrl: r.buttonUrl || "",
      };
    });
  return out;
}

function adminListPages_() {
  const { rows } = readAll_(SHEETS.PAGES);
  const byId = {};
  rows.forEach((r) => (byId[r.id] = r));
  // Always return a row for every known page key, even if never edited yet,
  // so the admin UI has something to show/edit for each section.
  return PAGE_KEYS.map((key) => {
    const r = byId[key];
    return {
      id: key,
      title: r ? r.title || "" : "",
      subtitle: r ? r.subtitle || "" : "",
      description: r ? r.description || "" : "",
      image: r ? r.imageUrl || "" : "",
      buttonText: r ? r.buttonText || "" : "",
      buttonUrl: r ? r.buttonUrl || "" : "",
      active: r ? normalizeBool_(r.active) : true,
      displayOrder: r ? Number(r.displayOrder || 0) : PAGE_KEYS.indexOf(key),
      updatedAt: r ? r.updatedAt || "" : "",
    };
  });
}

function updatePage_(body) {
  const id = String(body.id || "").trim();
  if (!PAGE_KEYS.includes(id)) return fail_(`Unknown page key. Expected one of: ${PAGE_KEYS.join(", ")}`);

  const ss = getSpreadsheet_();
  const sheet = getOrCreateSheet_(ss, SHEETS.PAGES);
  const { rows } = readAll_(SHEETS.PAGES);
  const existing = rows.find((r) => r.id === id);
  const now = new Date().toISOString();

  const obj = {
    id,
    title: body.title !== undefined ? body.title : existing ? existing.title : "",
    subtitle: body.subtitle !== undefined ? body.subtitle : existing ? existing.subtitle : "",
    description: body.description !== undefined ? body.description : existing ? existing.description : "",
    imageUrl: body.imageUrl !== undefined ? body.imageUrl : existing ? existing.imageUrl : "",
    buttonText: body.buttonText !== undefined ? body.buttonText : existing ? existing.buttonText : "",
    buttonUrl: body.buttonUrl !== undefined ? body.buttonUrl : existing ? existing.buttonUrl : "",
    active: body.active !== undefined ? !!body.active : existing ? normalizeBool_(existing.active) : true,
    displayOrder: body.displayOrder !== undefined ? Number(body.displayOrder) : existing ? Number(existing.displayOrder || 0) : PAGE_KEYS.indexOf(id),
    updatedAt: now,
  };

  withLock_(() => {
    if (existing) {
      sheet.getRange(existing._row, 1, 1, SCHEMA.Pages.length).setValues([writeRow_(sheet, SCHEMA.Pages, obj)]);
    } else {
      sheet.appendRow(writeRow_(sheet, SCHEMA.Pages, obj));
    }
  });

  return ok_({ message: "Page updated", page: obj });
}

// =====================================================================
// IMAGE UPLOAD — Google Drive
// Images are organized under one root "CTUG" folder with a subfolder per
// content category (Events/Team/Activities/Achievements/Gallery). Only the
// resulting URL + Drive file ID are ever stored in the Spreadsheet — never
// binary data.
// =====================================================================

const DRIVE_ROOT_FOLDER_NAME = "CTUG";
const DRIVE_CATEGORIES = ["Events", "Team", "Activities", "Achievements", "Gallery"];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

function getOrCreateDriveFolder_(name, parent) {
  const parentFolder = parent || DriveApp.getRootFolder();
  const existing = parentFolder.getFoldersByName(name);
  if (existing.hasNext()) return existing.next();
  return parentFolder.createFolder(name);
}

function getCategoryFolder_(category) {
  const root = getOrCreateDriveFolder_(DRIVE_ROOT_FOLDER_NAME);
  const safeCategory = DRIVE_CATEGORIES.includes(category) ? category : "Gallery";
  return getOrCreateDriveFolder_(safeCategory, root);
}

/**
 * body: { category, filename, mimeType, base64Data }
 * base64Data must NOT include the "data:image/...;base64," prefix — the
 * frontend/Express layer strips that before sending.
 */
function uploadImage_(body) {
  const { category, filename, mimeType, base64Data } = body;
  if (!base64Data || !mimeType || !filename) return fail_("Missing image data.");
  if (ALLOWED_MIME_TYPES.indexOf(String(mimeType).toLowerCase()) === -1) {
    return fail_("Only JPG, PNG, and WEBP images are allowed.");
  }

  let bytes;
  try {
    bytes = Utilities.base64Decode(base64Data);
  } catch (e) {
    return fail_("Invalid image data.");
  }
  if (bytes.length > MAX_UPLOAD_BYTES) {
    return fail_("Image is too large. Maximum size is 5MB.");
  }

  const folder = getCategoryFolder_(category);
  const blob = Utilities.newBlob(bytes, mimeType, filename);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  const fileId = file.getId();
  // A direct-viewable image URL (works in <img src>), not the "open in
  // Drive viewer" share link.
  const url = `https://lh3.googleusercontent.com/d/${fileId}`;

  return ok_({ message: "Image uploaded", url, fileId });
}

function deleteImage_(body) {
  const fileId = body.fileId;
  if (!fileId) return fail_("File ID is required.");
  try {
    const file = DriveApp.getFileById(fileId);
    file.setTrashed(true);
  } catch (e) {
    return fail_("Could not delete the file (it may already be removed).");
  }
  return ok_({ message: "Image deleted" });
}

// TEMPORARY — run these once manually from the Apps Script editor to trigger
// Google's authorization prompts for this (new) project, then delete both.
// Not called by doGet/doPost; harmless to leave deployed, but remove once
// authorization is confirmed to keep the file matching production exactly.
// Run _grantSheetsAccess AFTER Script Properties (SPREADSHEET_ID) are set.
function _grantDriveAccess() {
  DriveApp.getRootFolder();
}

function _grantSheetsAccess() {
  getSpreadsheet_().getName();
}

// TEMPORARY — run this once after connecting a NEW Apps Script project to an
// EXISTING, already-populated spreadsheet. nextId_()'s counters live in this
// project's Script Properties, which start at zero for a brand-new project —
// left unfixed, newly created records would eventually collide with existing
// IDs (e.g. a new event reaching "EVT010" would collide with a real one).
// This scans every existing ID per sheet and bumps each counter to at least
// the current max, then logs the result. Safe to run multiple times.
function _fixIdCounters() {
  const props = PropertiesService.getScriptProperties();
  ["Events", "Team", "Activities", "Achievements", "Gallery"].forEach((entityName) => {
    const prefix = ID_PREFIX[entityName];
    const { rows } = readAll_(SHEETS[entityName.toUpperCase()]);
    const maxNum = rows.reduce((max, r) => {
      const match = String(r.id || "").match(new RegExp(`^${prefix}(\\d+)$`));
      return match ? Math.max(max, Number(match[1])) : max;
    }, 0);
    const key = `ID_COUNTER_${entityName}`;
    const current = Number(props.getProperty(key) || "0");
    if (maxNum > current) {
      props.setProperty(key, String(maxNum));
      Logger.log(`${entityName}: counter ${current} -> ${maxNum}`);
    } else {
      Logger.log(`${entityName}: counter ${current} already safe (max existing ID ${maxNum})`);
    }
  });
}
