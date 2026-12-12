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

function friendlyErrorMessage(message, status) {
  const text = String(message || "");
  if (status === 429) {
    return "Too many requests. Please wait a moment and try again.";
  }
  if (/events_slug_key|duplicate key value|slug already exists/i.test(text)) {
    return "That URL slug is already being used. Please choose a different slug.";
  }
  if (/err_connection_refused|network error|failed to fetch|fetch failed|econnrefused/i.test(text) || (!status && !text)) {
    return "Unable to connect to the server. Please check your connection and try again.";
  }
  if (status >= 500 || /supabase|axioserror|internal server error/i.test(text)) {
    return "Something went wrong while processing your request. Please try again.";
  }
  return text || "Request failed. Please try again.";
}

function normalizeApiError(err) {
  if (err.response) {
    err.response.data = {
      ...err.response.data,
      message: friendlyErrorMessage(err.response.data?.message, err.response.status),
    };
  } else {
    err.response = { data: { message: friendlyErrorMessage(err.message) } };
  }
  return err;
}

function throwLikeAxios(data) {
  const err = new Error(data?.message || "Request failed.");
  err.response = { data };
  throw err;
}

async function apiGet(path, { params, throwOnFail = true } = {}) {
  assertConfigured();
  try {
    const res = await axios.get(`${API_URL}${path}`, { params, headers: authHeaders() });
    if (typeof res.data !== "object" || res.data === null || !("success" in res.data)) {
      throwLikeAxios({ message: "Unexpected server response. Please verify API URL configuration." });
    }
    if (res.data && res.data.success === false && throwOnFail) throwLikeAxios(res.data);
    return { data: res.data };
  } catch (err) {
    normalizeApiError(err);
    if (err.response && err.response.status === 401) {
      window.dispatchEvent(new Event("auth-expired"));
    }
    throw err;
  }
}

async function apiPost(path, payload, { method = "post", throwOnFail = true } = {}) {
  assertConfigured();
  try {
    const res = await axios({ method, url: `${API_URL}${path}`, data: payload, headers: authHeaders() });
    if (typeof res.data !== "object" || res.data === null || !("success" in res.data)) {
      throwLikeAxios({ message: "Unexpected server response. Please verify API URL configuration." });
    }
    if (res.data && res.data.success === false) {
      if (/not authorized|log in/i.test(res.data.message || "")) {
        localStorage.removeItem("ctug_admin_token");
        localStorage.removeItem("ctug_admin_profile");
      }
      if (throwOnFail) throwLikeAxios(res.data);
    }
    return { data: res.data };
  } catch (err) {
    normalizeApiError(err);
    if (err.response && (err.response.status === 401 || err.response.status === 403)) {
      window.dispatchEvent(new Event("auth-expired"));
    }
    throw err;
  }
}

export const publicApi = {
  getParentEvents: () => apiGet("/parent-events"),
  getParentEvent: (slugOrId) => apiGet(`/parent-events/${encodeURIComponent(slugOrId)}`),
  getEventCategories: () => apiGet("/event-categories"),
  getEvents: (category) => apiGet("/events", { params: category && category !== "All" ? { category } : {} }),
  getEventBySlug: (slug) => apiGet(`/events/${encodeURIComponent(slug)}`),
  registerEvent: (payload) => apiPost("/registrations", payload),
  getFaculty: () => apiGet("/faculty"),
  getOfficeBearers: () => apiGet("/office-bearers"),
  getActivities: (category) => apiGet("/activities", { params: category && category !== "All" ? { category } : {} }),
  getAchievements: () => apiGet("/achievements"),
  getGallery: (category) => apiGet("/gallery", { params: category && category !== "All" ? { category } : {} }),
  getPages: () => apiGet("/pages"),
  submitContact: (payload) => apiPost("/contact", payload),
};

export const authApi = {
  login: (email, password) => apiPost("/auth/login", { email, password }),
  me: () => apiGet("/auth/me"),
  createInitialAdmin: (payload) => apiPost("/auth/create-initial-admin", payload),
};

export const adminApi = {
  getDashboardStats: () => apiGet("/dashboard"),
  getRegistrations: () => apiGet("/registrations"),
  updateRegistrationStatus: (id, status) => apiPost(`/registrations/${id}`, { status }, { method: "put" }),
  syncRegistration: (id) => apiPost(`/registrations/${id}/sync`),

  listEvents: () => apiGet("/events"),
  createEvent: (payload) => apiPost("/events", payload),
  updateEvent: (id, payload) => apiPost(`/events/${id}`, payload, { method: "put" }),
  deleteEvent: (id) => apiPost(`/events/${id}`, null, { method: "delete" }),
  duplicateEvent: (id) => apiPost(`/events/${id}/duplicate`),
  syncEvent: (id) => apiPost(`/events/${id}/sync`),
  getEventSheetStatus: (id) => apiGet(`/events/${id}/sheet/status`),
  generateEventSheet: (id) => apiPost(`/events/${id}/sheet`),

  listEventCategories: () => apiGet("/event-categories"),
  createEventCategory: (payload) => apiPost("/event-categories", payload),
  updateEventCategory: (id, payload) => apiPost(`/event-categories/${id}`, payload, { method: "put" }),
  deleteEventCategory: (id) => apiPost(`/event-categories/${id}`, null, { method: "delete" }),

  listFaculty: () => apiGet("/faculty"),
  createFaculty: (payload) => apiPost("/faculty", payload),
  updateFaculty: (id, payload) => apiPost(`/faculty/${id}`, payload, { method: "put" }),
  deleteFaculty: (id) => apiPost(`/faculty/${id}`, null, { method: "delete" }),

  listOfficeBearers: () => apiGet("/office-bearers"),
  createOfficeBearer: (payload) => apiPost("/office-bearers", payload),
  updateOfficeBearer: (id, payload) => apiPost(`/office-bearers/${id}`, payload, { method: "put" }),
  deleteOfficeBearer: (id) => apiPost(`/office-bearers/${id}`, null, { method: "delete" }),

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
  markMessageRead: (id, isRead = true) => apiPost(`/contact/${id}`, { status: isRead ? 'read' : 'unread' }, { method: "put" }),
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
      })
      .catch((err) => {
        normalizeApiError(err);
        throw err;
      });
  },
  deleteImage: (fileId) => apiPost(`/uploads/delete`, { fileId }),
  
  // Teams
  getTeams: () => apiGet("/registrations"), // using registrations to get all
  deleteTeam: (id) => apiPost(`/teams/${id}`, null, { method: "delete" }),
  getTeamMembers: (teamId) => apiGet(`/teams/${teamId}/members`),
  addTeamMember: (teamId, payload) => apiPost(`/teams/${teamId}/members`, payload),
  removeTeamMember: (teamId, memberId) => apiPost(`/teams/${teamId}/members/${memberId}`, null, { method: "delete" }),
  changeTeamLeader: (teamId, memberId) => apiPost(`/teams/${teamId}/leader/${memberId}`, null, { method: "put" }),
};

export const registrationApi = {
  register: (payload) => apiPost("/registrations", payload, { throwOnFail: false }),
};

export function resolveImageUrl(url) {
  return url || null;
}

// Standalone exports for Parent Events
export const getParentEvents = async () => {
  try {
    const { data } = await apiGet('/parent-events');
    return data;
  } catch (err) {
    return err.response?.data || { success: false, message: err.message };
  }
};
export const getParentEvent = async (idOrSlug) => {
  try {
    const { data } = await apiGet(`/parent-events/${idOrSlug}`);
    return data;
  } catch (err) {
    return err.response?.data || { success: false, message: err.message };
  }
};
export const createParentEvent = async (payload) => {
  try {
    const { data } = await apiPost('/parent-events', payload);
    return data;
  } catch (err) {
    return err.response?.data || { success: false, message: err.message };
  }
};
export const updateParentEvent = async (id, payload) => {
  try {
    const { data } = await apiPost(`/parent-events/${id}`, payload, { method: 'put' });
    return data;
  } catch (err) {
    return err.response?.data || { success: false, message: err.message };
  }
};
export const deleteParentEvent = async (id) => {
  try {
    const { data } = await apiPost(`/parent-events/${id}`, null, { method: 'delete' });
    return data;
  } catch (err) {
    return err.response?.data || { success: false, message: err.message };
  }
};
export const uploadImage = async (file, category) => {
  try {
    const { data } = await adminApi.uploadImage(file, category);
    return data;
  } catch (err) {
    return err.response?.data || { success: false, message: err.message };
  }
};
