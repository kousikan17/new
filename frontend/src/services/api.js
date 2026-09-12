import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

function assertConfigured() {
  if (!API_URL) {
    throw new Error("VITE_API_URL is not configured.");
  }
}

function authHeaders() {
  const token = localStorage.getItem("ctug_admin_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * The Express backend always mirrors Apps Script's own convention: HTTP 200
 * with a `{success: false, message}` body for logical failures, not a 4xx/5xx
 * status. We synthesize an axios-shaped error and throw it whenever `success`
 * is false — UNLESS the caller opted out via `throwOnFail: false` (used only
 * by event registration, whose UI branches on `res.data.success` itself to
 * show the specific already-registered message rather than a generic error).
 */
function throwLikeAxios(data) {
  const err = new Error(data?.message || "Request failed.");
  err.response = { data };
  throw err;
}

async function apiGet(path, { params, throwOnFail = true } = {}) {
  assertConfigured();
  const res = await axios.get(`${API_URL}${path}`, { params, headers: authHeaders() });
  if (res.data && res.data.success === false && throwOnFail) throwLikeAxios(res.data);
  return { data: res.data };
}

async function apiPost(path, payload, { method = "post", throwOnFail = true } = {}) {
  assertConfigured();
  const res = await axios({ method, url: `${API_URL}${path}`, data: payload, headers: authHeaders() });
  if (res.data && res.data.success === false) {
    if (/not authorized|log in again/i.test(res.data.message || "")) {
      localStorage.removeItem("ctug_admin_token");
      localStorage.removeItem("ctug_admin_profile");
    }
    if (throwOnFail) throwLikeAxios(res.data);
  }
  return { data: res.data };
}

// ---- Public endpoints (same response shape as before: res.data.events, res.data.event, ...) ----
export const publicApi = {
  getEvents: (category) => apiGet("/events", { params: category && category !== "All" ? { category } : {} }),
  getEventBySlug: (slug) => apiGet(`/events/${encodeURIComponent(slug)}`),
  getTeam: () => apiGet("/team"),
  getActivities: (category) => apiGet("/activities", { params: category && category !== "All" ? { category } : {} }),
  getAchievements: () => apiGet("/achievements"),
  getGallery: (category) => apiGet("/gallery", { params: category && category !== "All" ? { category } : {} }),
  getPages: () => apiGet("/pages"),
  submitContact: (payload) => apiPost("/contact", payload),
};

// ---- Admin auth ----
export const authApi = {
  login: (email, password) => apiPost("/auth/login", { email, password }),
  me: () => apiGet("/auth/me"),
  createInitialAdmin: (payload) => apiPost("/auth/create-initial-admin", payload),
};

// ---- Admin resource CRUD ----
export const adminApi = {
  getDashboardStats: () => apiGet("/dashboard/stats"),
  getRegistrationSummary: () => apiGet("/registrations/summary"),

  listEvents: () => apiGet("/events"),
  createEvent: (payload) => apiPost("/events", payload),
  updateEvent: (id, payload) => apiPost(`/events/${id}`, payload, { method: "put" }),
  deleteEvent: (id) => apiPost(`/events/${id}`, null, { method: "delete" }),

  listTeam: () => apiGet("/team"),
  createTeamMember: (payload) => apiPost("/team", payload),
  updateTeamMember: (id, payload) => apiPost(`/team/${id}`, payload, { method: "put" }),
  deleteTeamMember: (id) => apiPost(`/team/${id}`, null, { method: "delete" }),

  listActivities: () => apiGet("/activities"),
  createActivity: (payload) => apiPost("/activities", payload),
  updateActivity: (id, payload) => apiPost(`/activities/${id}`, payload, { method: "put" }),
  deleteActivity: (id) => apiPost(`/activities/${id}`, null, { method: "delete" }),

  listAchievements: () => apiGet("/achievements"),
  createAchievement: (payload) => apiPost("/achievements", payload),
  updateAchievement: (id, payload) => apiPost(`/achievements/${id}`, payload, { method: "put" }),
  deleteAchievement: (id) => apiPost(`/achievements/${id}`, null, { method: "delete" }),

  listGallery: () => apiGet("/gallery"),
  createGalleryItem: (payload) => apiPost("/gallery", payload),
  updateGalleryItem: (id, payload) => apiPost(`/gallery/${id}`, payload, { method: "put" }),
  deleteGalleryItem: (id) => apiPost(`/gallery/${id}`, null, { method: "delete" }),

  getPages: () => apiGet("/pages"),
  updatePage: (id, payload) => apiPost(`/pages/${id}`, payload, { method: "put" }),

  getMessages: () => apiGet("/contact"),
  markMessageRead: (id, isRead = true) => apiPost(`/contact/${id}/read`, { isRead }, { method: "put" }),
  deleteMessage: (id) => apiPost(`/contact/${id}`, null, { method: "delete" }),

  uploadImage: (file, category, onProgress) => {
    assertConfigured();
    const form = new FormData();
    form.append("image", file);
    form.append("category", category);
    return axios
      .post(`${API_URL}/uploads`, form, {
        headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (onProgress && evt.total) onProgress(Math.round((evt.loaded / evt.total) * 100));
        },
      })
      .then((res) => {
        if (res.data && res.data.success === false) throwLikeAxios(res.data);
        return { data: res.data };
      });
  },
  deleteImage: (fileId) => apiPost(`/uploads/${fileId}`, null, { method: "delete" }),
};

// ---- Event registration (unchanged flow: React -> Express -> Apps Script -> Registrations sheet) ----
// throwOnFail: false — EventRegister.jsx branches on res.data.success itself
// so it can show the specific "already registered" message.
export const registrationApi = {
  register: (payload) => apiPost("/registrations", payload, { throwOnFail: false }),
};

// Images are plain URLs (now backed by Google Drive via the upload flow, or
// still a pasted external URL) — nothing to resolve against this frontend.
export function resolveImageUrl(url) {
  return url || null;
}
