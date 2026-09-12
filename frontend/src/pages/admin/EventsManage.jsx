import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Loader2, Eye, EyeOff, Star, StarOff } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import ImageUploadField from "../../components/admin/ImageUploadField";
import Modal from "../../components/public/Modal";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import { adminApi, resolveImageUrl } from "../../services/api";
import { useToast } from "../../context/ToastContext";

const CATEGORIES = ["Technical", "Workshop", "Competition", "Seminar", "Hackathon"];

const emptyForm = {
  title: "",
  shortDescription: "",
  description: "",
  date: "",
  time: "",
  venue: "",
  category: CATEGORIES[0],
  rules: "",
  coordinators: "",
  registrationEnabled: false,
  featured: false,
  status: "draft",
  imageUrl: "",
  displayOrder: 0,
};

export default function EventsManage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    setError(null);
    adminApi
      .listEvents()
      .then((res) => setEvents(res.data.events))
      .catch(() => setError("Failed to load events."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (event) => {
    setEditing(event);
    setForm({
      title: event.title,
      shortDescription: event.shortDescription,
      description: event.description,
      date: String(event.date).slice(0, 10),
      time: event.time,
      venue: event.venue,
      category: event.category,
      rules: event.rules || "",
      coordinators: event.coordinators || "",
      registrationEnabled: event.registrationEnabled,
      featured: event.featured,
      status: event.status,
      imageUrl: event.image || "",
      displayOrder: event.displayOrder ?? 0,
    });
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : type === "number" ? Number(value) : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateEvent(editing.id, form);
        showToast("Event updated", "success");
      } else {
        await adminApi.createEvent(form);
        showToast("Event created", "success");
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
    } catch {
      showToast("Failed to delete event.", "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  const filtered = events.filter((e) => {
    const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All" || e.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const columns = [
    {
      key: "title",
      label: "Event",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-navy-100">
            {row.image && <img src={resolveImageUrl(row.image)} alt="" className="h-full w-full object-cover" />}
          </div>
          <span className="font-medium text-navy-800">{row.title}</span>
        </div>
      ),
    },
    { key: "category", label: "Category" },
    { key: "date", label: "Date", render: (row) => new Date(row.date).toLocaleDateString() },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span className={`badge ${row.status === "published" ? "bg-emerald-400/15 text-emerald-300" : "bg-white/10 text-slate-300"}`}>
          {row.status === "published" ? "Published" : "Draft"}
        </span>
      ),
    },
    {
      key: "registrationEnabled",
      label: "Registration",
      render: (row) => (
        <span className={`badge ${row.registrationEnabled ? "bg-emerald-400/15 text-emerald-300" : "bg-navy-50 text-navy-500"}`}>
          {row.registrationEnabled ? "Open" : "Closed"}
        </span>
      ),
    },
    {
      key: "featured",
      label: "Featured",
      render: (row) => (row.featured ? <Star className="h-4 w-4 text-gold-300 fill-gold-300" /> : <span className="text-slate-600">—</span>),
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
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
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
                onClick={() => toggleField(row, "status", row.status === "published" ? "draft" : "published", "Event published", "Event unpublished")}
                className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400"
                aria-label={row.status === "published" ? "Unpublish" : "Publish"}
                title={row.status === "published" ? "Unpublish" : "Publish"}
              >
                {row.status === "published" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button
                onClick={() => toggleField(row, "featured", !row.featured, "Marked as featured", "Removed from featured")}
                className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-gold-300"
                aria-label={row.featured ? "Unfeature" : "Feature"}
                title={row.featured ? "Unfeature" : "Feature"}
              >
                {row.featured ? <StarOff className="h-4 w-4" /> : <Star className="h-4 w-4" />}
              </button>
              <button onClick={() => openEdit(row)} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400" aria-label="Edit">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => setDeleting(row)} className="rounded-lg p-2 text-navy-500 hover:bg-red-400/15 hover:text-red-300" aria-label="Delete">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="max-w-2xl">
        <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-navy-900">{editing ? "Edit Event" : "Add Event"}</h2>

          <ImageUploadField category="Events" value={form.imageUrl} onChange={(v) => setForm((f) => ({ ...f, imageUrl: v }))} />

          <div>
            <label className="label">Title</label>
            <input name="title" value={form.title} onChange={handleChange} className="input" required />
          </div>

          <div>
            <label className="label">Short Description</label>
            <input name="shortDescription" value={form.shortDescription} onChange={handleChange} className="input" maxLength={160} required />
          </div>

          <div>
            <label className="label">Full Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={4} className="input resize-none" required />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Date</label>
              <input type="date" name="date" value={form.date} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Time</label>
              <input name="time" value={form.time} onChange={handleChange} className="input" placeholder="10:00 AM" required />
            </div>
            <div>
              <label className="label">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="input">
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Venue</label>
            <input name="venue" value={form.venue} onChange={handleChange} className="input" required />
          </div>

          <div>
            <label className="label">Rules & Guidelines (optional)</label>
            <textarea name="rules" value={form.rules} onChange={handleChange} rows={2} className="input resize-none" />
          </div>

          <div>
            <label className="label">Coordinators (optional)</label>
            <input name="coordinators" value={form.coordinators} onChange={handleChange} className="input" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="input">
                <option value="draft">Draft (hidden from public site)</option>
                <option value="published">Published (visible on public site)</option>
              </select>
            </div>
            <div>
              <label className="label">Display Order</label>
              <input type="number" name="displayOrder" value={form.displayOrder} onChange={handleChange} className="input" />
              <p className="mt-1 text-xs text-slate-500">Lower numbers appear first.</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
              <input type="checkbox" name="registrationEnabled" checked={form.registrationEnabled} onChange={handleChange} className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500" />
              <span className="text-sm font-medium text-navy-700">Enable registration</span>
            </label>
            <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
              <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500" />
              <span className="text-sm font-medium text-navy-700">Featured event</span>
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "Save Changes" : "Create Event"}
            </button>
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
