import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Loader2, Eye, EyeOff } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import ImageUploadField from "../../components/admin/ImageUploadField";
import Modal from "../../components/public/Modal";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import { adminApi } from "../../services/api";
import { useToast } from "../../context/ToastContext";

const CATEGORIES = ["Workshops", "Seminars", "Hackathons", "Coding Events", "Technical Competitions", "Industrial Visits", "Skill Development"];

const emptyForm = { title: "", description: "", category: CATEGORIES[0], image: "", active: true, date: "", display_order: 0 };

export default function ActivitiesManage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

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
      .listActivities()
      .then((res) => setActivities(res.data.data))
      .catch(() => setError("Failed to load activities."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (activity) => {
    setEditing(activity);
    setForm({
      title: activity.title || "",
      description: activity.description || "",
      category: activity.category || CATEGORIES[0],
      image: activity.image || "",
      active: activity.active ?? true,
      date: activity.date ? String(activity.date).slice(0, 10) : "",
      display_order: activity.display_order ?? 0,
    });
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        date: form.date || null,
        display_order: Number(form.display_order) || 0,
      };
      if (editing) {
        await adminApi.updateActivity(editing.id, payload);
        showToast("Activity updated", "success");
      } else {
        await adminApi.createActivity(payload);
        showToast("Activity created", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save activity.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (row) => {
    try {
      await adminApi.updateActivity(row.id, { active: !row.active });
      showToast(row.active ? "Activity hidden" : "Activity visible", "success");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update activity.", "error");
    }
  };

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await adminApi.deleteActivity(deleting.id);
      showToast("Activity deleted", "success");
      setDeleting(null);
      load();
    } catch {
      showToast("Failed to delete activity.", "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  const filtered = activities.filter((a) => a.title.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    { key: "title", label: "Title" },
    { key: "category", label: "Category" },
    { key: "description", label: "Description", render: (row) => <span className="line-clamp-1 max-w-xs block">{row.description}</span> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search activities..." />
        </div>
        <button onClick={openCreate} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add Activity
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
          emptyMessage="No activities found."
          renderActions={(row) => (
            <div className="flex items-center justify-end gap-1">
              <button onClick={() => toggleActive(row)} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400" aria-label={row.active ? "Hide" : "Show"} title={row.active ? "Hide" : "Show"}>
                {row.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="max-w-lg">
        <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-navy-900">{editing ? "Edit Activity" : "Add Activity"}</h2>

          <ImageUploadField label="Cover Image (optional)" category="Activities" value={form.image} onChange={(v) => setForm((f) => ({ ...f, image: v }))} />

          <div>
            <label className="label">Title</label>
            <input name="title" value={form.title} onChange={handleChange} className="input" required />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="input resize-none" required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="input">
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Display Order</label>
              <input type="number" name="display_order" value={form.display_order} onChange={handleChange} className="input" min="0" />
            </div>
          </div>

          <div>
            <label className="label">Date (optional)</label>
            <input type="date" name="date" value={form.date} onChange={handleChange} className="input" />
          </div>

          <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
            <input type="checkbox" name="active" checked={form.active} onChange={handleChange} className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500" />
            <span className="text-sm font-medium text-navy-700">Visible on public site</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "Save Changes" : "Create Activity"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteBusy}
        title="Delete this activity?"
        message={`"${deleting?.title}" will be permanently removed.`}
      />
    </div>
  );
}

