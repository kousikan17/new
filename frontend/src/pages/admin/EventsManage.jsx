import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Loader2, Eye, EyeOff, Star, StarOff, Copy, RefreshCw, ExternalLink } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import ImageUploadField from "../../components/admin/ImageUploadField";
import Modal from "../../components/public/Modal";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import { adminApi, resolveImageUrl, getParentEvents } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { DEFAULT_REGISTRATION_FIELDS, createCustomRegistrationField, normalizeRegistrationFields, validateRegistrationFields } from "../../lib/registrationFields";
import { formatIstInput, toIstTimestamp, parseIstDate } from "../../lib/dateTime";

const emptyForm = {
  title: "",
  short_description: "",
  full_description: "",
  date: "",
  end_date: "",
  start_time: "",
  end_time: "",
  venue: "",
  location_url: "",
  category_id: "",
  parent_event_id: "", // Real FK for parent event
  rules: "",
  coordinators: "",
  contact_information: "",
  registration_enabled: false,
  registration_start_date: "",
  registration_end_date: "",
  maximum_participants: "",
  registration_instructions: "",
  featured: false,
  event_status: "draft",
  event_image: "",
  registration_type: "individual",
  min_team_size: 1,
  max_team_size: 4,
  display_order: 0,
  custom_fields: DEFAULT_REGISTRATION_FIELDS,
};

export default function EventsManage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [categories, setCategories] = useState([]);
  const [parentEvents, setParentEvents] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [sheetBusy, setSheetBusy] = useState(false);
  const [sheetVerified, setSheetVerified] = useState(null);
  const [spreadsheetUrl, setSpreadsheetUrl] = useState("");

  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const { showToast } = useToast();
  const sheetGenerating = Boolean(editing && (form.google_sheet_gid === "__GENERATING__" || sheetBusy));
  const fieldsLocked = Boolean(editing && (form.google_sheet_name || sheetGenerating));

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      adminApi.listEvents(),
      adminApi.listEventCategories(),
      getParentEvents()
    ])
      .then(([eventsRes, catsRes, parentsRes]) => {
        setEvents(eventsRes.data.data);
        setCategories(catsRes.data.data);
        setParentEvents(parentsRes.success ? parentsRes.data : []);
      })
      .catch(() => setError("Failed to load events."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setSheetVerified(null);
    setSpreadsheetUrl("");
    setForm(emptyForm);
    setModalOpen(true);
  };

  const refreshSheetStatus = async (eventId, { silent = false } = {}) => {
    try {
      const res = await adminApi.getEventSheetStatus(eventId);
      const status = res.data?.data;
      if (status) {
        setSheetVerified(Boolean(status.exists));
        setSpreadsheetUrl(status.spreadsheet_url || "");
        setForm((current) => ({
          ...current,
          google_sheet_name: status.exists ? status.sheet_name : "",
          google_sheet_gid: status.exists ? status.sheet_gid : (status.generating ? "__GENERATING__" : ""),
        }));
        if (!silent) {
          showToast(
            status.exists
              ? `Verified: worksheet "${status.sheet_name}" exists in Google Sheets`
              : "Worksheet not found in Google Sheets. You can generate it now.",
            status.exists ? "success" : "error"
          );
        }
      }
    } catch (err) {
      if (!silent) {
        showToast(err.response?.data?.message || "Could not verify Google Sheet status.", "error");
      }
    }
  };

  const openEdit = (event) => {
    setEditing(event);
    setSheetVerified(event.google_sheet_name ? null : false);
    setSpreadsheetUrl("");
    setForm({
      title: event.title,
      short_description: event.short_description || "",
      full_description: event.full_description || "",
      date: event.date ? String(event.date).slice(0, 10) : "",
      end_date: event.end_date ? String(event.end_date).slice(0, 10) : "",
      start_time: event.start_time || "",
      end_time: event.end_time || "",
      venue: event.venue || "",
      location_url: event.location_url || "",
      category_id: event.category_id || "",
      rules: event.rules || "",
      coordinators: event.coordinators || "",
      contact_information: event.contact_information || "",
      registration_enabled: event.registration_enabled || false,
      registration_start_date: formatIstInput(event.registration_start_date),
      registration_end_date: formatIstInput(event.registration_end_date),
      maximum_participants: event.maximum_participants || "",
      registration_instructions: event.registration_instructions || "",
      registration_type: event.registration_type || "individual",
      min_team_size: event.min_team_size ?? 1,
      max_team_size: event.max_team_size ?? 4,
      featured: event.featured || false,
      event_status: event.event_status || "draft",
      event_image: event.event_image || "",
      google_sheet_name: event.google_sheet_name || "",
      google_sheet_gid: event.google_sheet_gid || "",
      display_order: event.display_order ?? 0,
      custom_fields: normalizeRegistrationFields(event.custom_fields),
      parent_event_id: event.parent_event_id || "",
    });
    setModalOpen(true);
    if (event.google_sheet_name) {
      refreshSheetStatus(event.id, { silent: true });
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : type === "number" ? (value ? Number(value) : "") : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldError = validateRegistrationFields(form.custom_fields);
    if (fieldError) {
      showToast(fieldError, "error");
      return;
    }

    if (form.registration_enabled && form.registration_type !== "individual") {
      const minSize = Number(form.min_team_size);
      const maxSize = Number(form.max_team_size);
      if (!Number.isInteger(maxSize) || maxSize < 1) {
        showToast("Maximum team size must be a positive integer.", "error");
        return;
      }
      if (!Number.isInteger(minSize) || minSize < 1) {
        showToast("Minimum team size must be a positive integer.", "error");
        return;
      }
      if (minSize > maxSize) {
        showToast("Minimum team size cannot exceed maximum team size.", "error");
        return;
      }
    }

    if (form.date) {
      const effectiveEndDate = form.end_date || form.date;
      const startAt = parseIstDate(form.date, form.start_time || "00:00");
      const endAt = parseIstDate(effectiveEndDate, form.end_time || "23:59");
      if (startAt && endAt && endAt.getTime() < startAt.getTime()) {
        showToast("End date and time cannot be earlier than start date and time.", "error");
        return;
      }
    }

    if (form.registration_start_date && form.registration_end_date) {
      const regStart = new Date(toIstTimestamp(form.registration_start_date));
      const regEnd = new Date(toIstTimestamp(form.registration_end_date));
      if (regEnd.getTime() < regStart.getTime()) {
        showToast("Registration end time cannot be earlier than registration start time.", "error");
        return;
      }
    }

    setSaving(true);
    try {
      const payload = { ...form };
      payload.custom_fields = normalizeRegistrationFields(form.custom_fields);
      if (fieldsLocked) delete payload.custom_fields;
      // Slugs are internal routing data. The backend generates/retains them;
      // administrators do not manage them from this form.
      delete payload.slug;
      
      // Clean up empty nullable fields and convert datetimes to Asia/Kolkata (+05:30)
      if (!payload.date) payload.date = null;
      if (!payload.end_date) payload.end_date = null;
      payload.registration_start_date = payload.registration_start_date ? toIstTimestamp(payload.registration_start_date) : null;
      payload.registration_end_date = payload.registration_end_date ? toIstTimestamp(payload.registration_end_date) : null;
      if (payload.maximum_participants === "") payload.maximum_participants = null;
      if (!payload.start_time) payload.start_time = null;
      if (!payload.end_time) payload.end_time = null;
      if (!payload.category_id) payload.category_id = null;
      if (!payload.parent_event_id) payload.parent_event_id = null;
      payload.display_order = Number(payload.display_order) || 0;
      if (payload.registration_type === "individual") {
        payload.min_team_size = 1;
        payload.max_team_size = 1;
      } else {
        payload.min_team_size = Number(payload.min_team_size) || 1;
        payload.max_team_size = Number(payload.max_team_size) || 4;
      }
      
      // We are no longer using 'category' for parent mapping
      delete payload.category;
      delete payload.google_sheet_name;
      delete payload.google_sheet_gid;

      let response;
      if (editing) {
        response = await adminApi.updateEvent(editing.id, payload);
      } else {
        response = await adminApi.createEvent(payload);
      }
      const sheetSync = response?.data?.sheetSync;
      if (sheetSync?.attempted && !sheetSync.success) {
        showToast(
          `Event ${editing ? "updated" : "created"}, but Google Sheets sync failed: ${sheetSync.message || "check Apps Script config"}`,
          "error"
        );
      } else {
        showToast(editing ? "Event updated" : "Event created", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save event.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleField = async (row, field, nextValue, labelOn, labelOff) => {
    try {
      await adminApi.updateEvent(row.id, { [field]: nextValue });
      showToast(nextValue ? labelOn : labelOff, "success");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update event.", "error");
    }
  };

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await adminApi.deleteEvent(deleting.id);
      showToast("Event deleted", "success");
      setDeleting(null);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete event.", "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleDuplicate = async (row) => {
    try {
      const response = await adminApi.duplicateEvent(row.id);
      const sheetSync = response?.data?.sheetSync;
      if (sheetSync?.attempted && !sheetSync.success) {
        showToast(`Event duplicated, but Google Sheets sync failed: ${sheetSync.message || "check Apps Script config"}`, "error");
      } else {
        showToast("Event duplicated", "success");
      }
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to duplicate event.", "error");
    }
  };

  const handleSyncEvent = async (row) => {
    try {
      await adminApi.syncEvent(row.id);
      showToast("Event synced to Google Sheet", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to sync event to Google Sheet.", "error");
    }
  };

  const generateSheet = async () => {
    const fieldError = validateRegistrationFields(form.custom_fields);
    if (fieldError) {
      showToast(fieldError, "error");
      return;
    }

    try {
       setSheetBusy(true);
       setSaving(true);
       const fields = normalizeRegistrationFields(form.custom_fields);
       // Persist current registration configuration first so Generate Sheet reflects latest fields & team size
       await adminApi.updateEvent(editing.id, {
         custom_fields: fields,
         registration_type: form.registration_type,
         min_team_size: form.registration_type === "individual" ? 1 : (Number(form.min_team_size) || 1),
         max_team_size: form.registration_type === "individual" ? 1 : (Number(form.max_team_size) || 4),
       });
       const response = await adminApi.generateEventSheet(editing.id);
       const sheetData = response.data?.data;
       if (!sheetData?.sheet_name || sheetData?.verified === false) {
         throw new Error("Could not verify worksheet creation in Google Spreadsheet.");
       }
       setSheetVerified(true);
       setSpreadsheetUrl(sheetData.spreadsheet_url || "");
       setForm((current) => ({
         ...current,
         custom_fields: fields,
         google_sheet_name: sheetData.sheet_name,
         google_sheet_gid: sheetData.sheet_gid,
       }));
       showToast(
         sheetData.already_existed
           ? `Google Sheet "${sheetData.sheet_name}" already exists and is linked`
           : `Google Sheet "${sheetData.sheet_name}" created and verified`,
         "success"
       );
       load();
    } catch (err) {
       if (sheetGenerating) {
         setForm((current) => ({ ...current, google_sheet_gid: "" }));
       }
       showToast(err.response?.data?.message || err.message || "Failed to generate Google Sheet", "error");
    } finally {
       setSheetBusy(false);
       setSaving(false);
    }
  };

  const updateRegistrationField = (key, changes) => {
    setForm((current) => ({
      ...current,
      custom_fields: normalizeRegistrationFields(current.custom_fields).map((field) => (
        field.key === key ? { ...field, ...changes } : field
      )),
    }));
  };

  const addCustomField = () => {
    if (fieldsLocked) return;
    setForm((current) => ({
      ...current,
      custom_fields: [...normalizeRegistrationFields(current.custom_fields), createCustomRegistrationField()],
    }));
  };

  const removeCustomField = (key) => {
    if (fieldsLocked) return;
    setForm((current) => ({
      ...current,
      custom_fields: normalizeRegistrationFields(current.custom_fields).filter((field) => field.key !== key),
    }));
  };

  const filtered = events.filter((e) => {
    const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All" || e.category_id === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const columns = [
    {
      key: "title",
      label: "Event",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-navy-100">
            {row.event_image && <img src={resolveImageUrl(row.event_image)} alt="" className="h-full w-full object-cover" />}
          </div>
          <span className="font-medium text-navy-800">{row.title}</span>
        </div>
      ),
    },
    { key: "parent_event", label: "Parent Event", render: (row) => row.parent_event?.title || "None" },
    { key: "category", label: "Category", render: (row) => row.event_category?.name || "None" },
    { key: "date", label: "Date", render: (row) => row.date ? new Date(row.date).toLocaleDateString() : "TBD" },
    {
      key: "event_status",
      label: "Status",
      render: (row) => {
        const statuses = {
          'draft': { label: 'Draft', classes: 'bg-white/10 text-slate-500 border border-slate-200' },
          'published': { label: 'Published', classes: 'bg-blue-100 text-blue-700' },
          'scheduled': { label: 'Scheduled', classes: 'bg-indigo-100 text-indigo-700' },
          'ongoing': { label: 'Active Now', classes: 'bg-emerald-100 text-emerald-700' },
          'registration_open': { label: 'Reg Open', classes: 'bg-emerald-100 text-emerald-700' },
          'registration_closed': { label: 'Reg Closed', classes: 'bg-orange-100 text-orange-700' },
          'completed': { label: 'Completed', classes: 'bg-slate-100 text-slate-700' },
          'archived': { label: 'Archived', classes: 'bg-slate-100 text-slate-400' }
        };
        const s = statuses[row.effective_status || row.event_status] || statuses['draft'];
        return <span className={`badge ${s.classes}`}>{s.label}</span>;
      },
    },
    {
      key: "registration_enabled",
      label: "Registration",
      render: (row) => (
        <span className={`badge ${row.registration_enabled ? "bg-emerald-400/15 text-emerald-600" : "bg-navy-50 text-navy-500"}`}>
          {row.registration_enabled ? "Enabled" : "Disabled"}
        </span>
      ),
    },
    {
      key: "featured",
      label: "Featured",
      render: (row) => (row.featured ? <Star className="h-4 w-4 text-gold-400 fill-gold-400" /> : <span className="text-slate-400">—</span>),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search events..." />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input sm:w-48">
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <button onClick={openCreate} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add Event
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          emptyMessage="No events found."
          renderActions={(row) => (
            <div className="flex items-center justify-end gap-1">
              <button
                onClick={() => toggleField(row, "event_status", row.event_status === "published" ? "draft" : "published", "Event published", "Event unpublished")}
                className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400"
                aria-label={row.event_status === "published" ? "Unpublish" : "Publish"}
                title={row.event_status === "published" ? "Unpublish" : "Publish"}
              >
                {row.event_status === "published" || row.event_status === "registration_open" || row.event_status === "registration_closed" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button
                onClick={() => toggleField(row, "featured", !row.featured, "Marked as featured", "Removed from featured")}
                className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-gold-400"
                aria-label={row.featured ? "Unfeature" : "Feature"}
                title={row.featured ? "Unfeature" : "Feature"}
              >
                {row.featured ? <StarOff className="h-4 w-4" /> : <Star className="h-4 w-4" />}
              </button>
              <button onClick={() => handleSyncEvent(row)} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400" aria-label="Sync to Google Sheet" title="Sync to Google Sheet">
                <RefreshCw className="h-4 w-4" />
              </button>
              <button onClick={() => handleDuplicate(row)} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400" aria-label="Duplicate" title="Duplicate Event">
                <Copy className="h-4 w-4" />
              </button>
              <button onClick={() => openEdit(row)} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400" aria-label="Edit" title="Edit">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => setDeleting(row)} className="rounded-lg p-2 text-navy-500 hover:bg-red-400/15 hover:text-red-600" aria-label="Delete" title="Delete">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="admin-event-modal max-w-4xl">
        <form onSubmit={handleSubmit} className="flex flex-col max-h-[90vh]">
          <div className="p-6 sm:px-8 border-b border-white/10 flex items-center justify-between sticky top-0 bg-ink-800 z-10 rounded-t-2xl">
            <h2 className="text-xl font-bold text-white">{editing ? "Edit Event" : "Create New Event"}</h2>
            <div className="flex gap-3">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Event"}
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8">
            {/* Header / Media */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Event Title</label>
                    <input name="title" value={form.title} onChange={handleChange} className="input text-lg font-medium" required />
                  </div>
                </div>
                <div>
                  <label className="label">Short Description</label>
                  <textarea name="short_description" value={form.short_description} onChange={handleChange} rows={2} className="input resize-none" maxLength={200} required />
                  <p className="text-xs text-slate-500 mt-1">Shown in cards. Max 200 characters.</p>
                </div>
              </div>
              <div>
                <ImageUploadField category="Events" value={form.event_image} onChange={(v) => setForm((f) => ({ ...f, event_image: v }))} label="Event Cover Image" />
              </div>
            </div>

            {/* Core Info */}
            <div className="p-6 rounded-xl border border-white/10 bg-black/20 space-y-5">
              <h3 className="font-semibold text-white">Event Details</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label">Parent Event</label>
                  <select name="parent_event_id" value={form.parent_event_id} onChange={handleChange} className="input">
                    <option value="">-- None --</option>
                    {parentEvents.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Category</label>
                  <select name="category_id" value={form.category_id} onChange={handleChange} className="input">
                    <option value="">-- Select Category --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Start Date</label>
                  <input type="date" name="date" value={form.date} onChange={handleChange} className="input" />
                </div>
                <div>
                  <label className="label">End Date</label>
                  <input type="date" name="end_date" value={form.end_date} min={form.date || undefined} onChange={handleChange} className="input" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="label">Start Time (IST)</label>
                    <input type="time" name="start_time" value={form.start_time} onChange={handleChange} className="input" />
                  </div>
                  <div>
                    <label className="label">End Time (IST)</label>
                    <input type="time" name="end_time" value={form.end_time} onChange={handleChange} className="input" />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Venue / Location</label>
                  <input name="venue" value={form.venue} onChange={handleChange} className="input" placeholder="e.g. Main Auditorium" />
                </div>
                <div>
                  <label className="label">Location Maps URL</label>
                  <input name="location_url" value={form.location_url} onChange={handleChange} className="input" placeholder="https://maps.google.com/..." />
                </div>
              </div>

              <div>
                <label className="label">Full Description</label>
                <textarea name="full_description" value={form.full_description} onChange={handleChange} rows={6} className="input font-mono text-sm" placeholder="Use Markdown format for rich text..." />
              </div>
            </div>

            {/* Registration Settings */}
            <div className="p-6 rounded-xl border border-white/10 bg-black/20 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">Registration Settings</h3>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-sm font-medium text-slate-300">Enable Registrations</span>
                  <input type="checkbox" name="registration_enabled" checked={form.registration_enabled} onChange={handleChange} className="h-5 w-5 rounded border-slate-300 text-royal-500 focus:ring-royal-500" />
                </label>
              </div>

              {form.registration_enabled && (
                <div className="grid gap-4 sm:grid-cols-3 pt-4 border-t border-white/10">
                  <div>
                    <label className="label">Registration Type</label>
                    <select name="registration_type" value={form.registration_type} onChange={handleChange} className="input">
                      <option value="individual">Individual</option>
                      <option value="team">Team</option>
                      <option value="both">Both</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Min Team Size</label>
                    <input type="number" name="min_team_size" value={form.registration_type === "individual" ? 1 : form.min_team_size} onChange={handleChange} min="1" disabled={form.registration_type === 'individual'} className="input" placeholder="1" />
                  </div>
                  <div>
                    <label className="label">Max Team Size</label>
                    <input type="number" name="max_team_size" value={form.registration_type === "individual" ? 1 : form.max_team_size} onChange={handleChange} min="1" disabled={form.registration_type === 'individual'} className="input" placeholder="e.g. 4, 6, 10, 20" />
                  </div>
                  <div>
                    <label className="label">Max Participants</label>
                    <input type="number" name="maximum_participants" value={form.maximum_participants} onChange={handleChange} min="1" className="input" placeholder="Unlimited" />
                  </div>
                  <div>
                    <label className="label">Reg. Start Time (IST)</label>
                    <input type="datetime-local" name="registration_start_date" value={form.registration_start_date} onChange={handleChange} className="input" />
                  </div>
                  <div>
                    <label className="label">Reg. End Time (IST)</label>
                    <input type="datetime-local" name="registration_end_date" value={form.registration_end_date} onChange={handleChange} className="input" />
                  </div>
                  <div className="col-span-3">
                    <label className="label">Registration Instructions</label>
                    <textarea name="registration_instructions" value={form.registration_instructions} onChange={handleChange} rows={2} className="input resize-none" placeholder="Special instructions shown to users when registering..." />
                  </div>
                </div>
              )}
            </div>

            {/* Default Registration Fields */}
            {form.registration_enabled && (
              <div className="p-6 rounded-xl border border-white/10 bg-black/20 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-white">Registration Fields</h3>
                    <p className="mt-1 text-sm text-slate-500">Choose which default participant details are shown and required for this event. Add custom fields when needed.</p>
                  </div>
                </div>

                {fieldsLocked && (
                  <p className="rounded-lg border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
                    Registration fields are locked because the Google Sheet has already been generated.
                  </p>
                )}

                <div className="space-y-3">
                  {normalizeRegistrationFields(form.custom_fields).filter((field) => !field.custom).map((field) => (
                    <div key={field.key} className="grid gap-3 rounded-lg border border-white/10 bg-black/30 p-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                      <div>
                        <label className="label text-xs">Field Label</label>
                        <input
                          type="text"
                          value={field.label}
                          onChange={(e) => updateRegistrationField(field.key, { label: e.target.value })}
                          className="input py-2"
                          required={field.enabled}
                          disabled={fieldsLocked}
                        />
                      </div>
                      <label className="flex items-center gap-2 pb-2 text-sm text-slate-300">
                        <input
                          type="checkbox"
                          checked={field.enabled}
                          disabled={fieldsLocked || field.key === "student_name" || field.key === "email"}
                          onChange={(e) => updateRegistrationField(field.key, { enabled: e.target.checked, required: e.target.checked && field.required })}
                          className="rounded border-slate-300 text-royal-500"
                        />
                        Enabled
                      </label>
                      <label className="flex items-center gap-2 pb-2 text-sm text-slate-300">
                        <input
                          type="checkbox"
                          checked={field.required}
                          disabled={fieldsLocked || !field.enabled || field.key === "student_name" || field.key === "email"}
                          onChange={(e) => updateRegistrationField(field.key, { required: e.target.checked })}
                          className="rounded border-slate-300 text-royal-500"
                        />
                        Required
                      </label>
                    </div>
                  ))}

                  <div className="flex justify-end pt-2">
                    <button type="button" onClick={addCustomField} disabled={fieldsLocked} className="btn-outline px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50">
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>

                  {normalizeRegistrationFields(form.custom_fields).filter((field) => field.custom).map((field) => (
                    <div key={field.key} className="rounded-lg border border-cyprus-400/30 bg-cyprus-500/5 p-3">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-cyprus-300">Custom Field</span>
                        <button type="button" onClick={() => removeCustomField(field.key)} disabled={fieldsLocked} className="text-xs text-red-300 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-40">Remove</button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                        <div>
                          <label className="label text-xs">Field Label</label>
                          <input type="text" value={field.label} onChange={(e) => updateRegistrationField(field.key, { label: e.target.value })} className="input py-2" placeholder="e.g. Portfolio URL" required={field.enabled} disabled={fieldsLocked} />
                        </div>
                        <label className="flex items-center gap-2 pb-2 text-sm text-slate-300">
                          <input type="checkbox" checked={field.enabled} onChange={(e) => updateRegistrationField(field.key, { enabled: e.target.checked, required: e.target.checked && field.required })} className="rounded border-slate-300 text-royal-500" disabled={fieldsLocked} />
                          Enabled
                        </label>
                        <label className="flex items-center gap-2 pb-2 text-sm text-slate-300">
                          <input type="checkbox" checked={field.required} onChange={(e) => updateRegistrationField(field.key, { required: e.target.checked })} className="rounded border-slate-300 text-royal-500" disabled={fieldsLocked || !field.enabled} />
                          Required
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {editing && (
            <div className="p-6 rounded-xl border border-white/10 bg-black/20 space-y-5">
               <h3 className="font-semibold text-white">Google Sheet Tab</h3>
                {form.google_sheet_name ? (
                  <div className="text-sm text-slate-300 bg-black/30 border border-white/5 p-4 rounded-lg space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span>
                        Status: <strong className="text-emerald-500">{sheetVerified === true ? "Created & Verified" : "Created"}</strong>
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        <span>Sheet Name: <strong>{form.google_sheet_name}</strong></span>
                        <button type="button" onClick={() => refreshSheetStatus(editing.id)} disabled={saving} className="btn-outline text-xs px-3 py-1">
                          Verify
                        </button>
                        {spreadsheetUrl && (
                          <a
                            href={spreadsheetUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-primary text-xs px-3 py-1 inline-flex items-center gap-1.5"
                          >
                            Open Spreadsheet <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                    {spreadsheetUrl && (
                      <p className="text-xs text-slate-400 break-all">
                        Spreadsheet URL:{" "}
                        <a href={spreadsheetUrl} target="_blank" rel="noreferrer" className="text-cyan-300 underline hover:text-cyan-200">
                          {spreadsheetUrl}
                        </a>
                      </p>
                    )}
                  </div>
                ) : sheetGenerating ? (
                  <div className="text-sm text-slate-300 bg-black/30 border border-white/5 p-4 rounded-lg flex items-center justify-between">
                    <span>Status: <strong className="text-cyan-300">Generating...</strong></span>
                    <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
                  </div>
               ) : (
                  <div className="text-sm text-slate-300 bg-black/30 border border-white/5 p-4 rounded-lg flex items-center justify-between">
                     <span>Status: <strong className="text-slate-400">Not Created</strong></span>
                  <button type="button" onClick={generateSheet} disabled={saving || sheetBusy || fieldsLocked} className="btn-primary text-sm px-4 py-1.5">
                    {sheetBusy ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating...</> : "Generate Sheet"}
                  </button>
                  </div>
               )}
            </div>
            )}

            {/* Event Notes & Contacts */}
            <div className="p-6 rounded-xl border border-white/10 bg-black/20 space-y-5">
              <h3 className="font-semibold text-white">Rules & Contacts</h3>
              <div>
                <label className="label">Rules & Guidelines</label>
                <textarea name="rules" value={form.rules} onChange={handleChange} rows={3} className="input font-mono text-sm" placeholder="Markdown supported..." />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Coordinators</label>
                  <input name="coordinators" value={form.coordinators} onChange={handleChange} className="input" placeholder="Name, Phone..." />
                </div>
                <div>
                  <label className="label">Contact Information</label>
                  <input name="contact_information" value={form.contact_information} onChange={handleChange} className="input" placeholder="Email or Phone..." />
                </div>
              </div>
            </div>

            {/* Visibility / Status */}
            <div className="p-6 rounded-xl border border-white/10 bg-black/20 space-y-5">
              <h3 className="font-semibold text-white">Visibility & Status</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label">Event Status</label>
                  <select name="event_status" value={form.event_status} onChange={handleChange} className="input font-medium text-navy-900">
                    <option value="draft">Draft (Hidden)</option>
                    <option value="published">Published</option>
                    <option value="registration_open">Registration Open</option>
                    <option value="registration_closed">Registration Closed</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="label">Display Order</label>
                  <input type="number" name="display_order" value={form.display_order} onChange={handleChange} className="input" />
                </div>
                <div className="flex items-center mt-6">
                  <label className="flex items-center gap-3 cursor-pointer p-2 hover:bg-white/5 rounded-lg">
                    <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} className="h-4 w-4 rounded border-white/20 bg-[#0A0A0A] text-gold-500 focus:ring-gold-500" />
                    <span className="text-sm font-medium text-slate-300">Featured Event <Star className="inline w-4 h-4 text-gold-500 fill-gold-500 ml-1 -mt-0.5" /></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteBusy}
        title="Delete this event?"
        message={`"${deleting?.title}" will be permanently removed.`}
      />
    </div>
  );
}

