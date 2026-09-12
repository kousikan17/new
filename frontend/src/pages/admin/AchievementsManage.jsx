import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Loader2, Star, StarOff, Eye, EyeOff } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import ImageUploadField from "../../components/admin/ImageUploadField";
import Modal from "../../components/public/Modal";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import { adminApi } from "../../services/api";
import { useToast } from "../../context/ToastContext";

const emptyForm = {
  title: "",
  description: "",
  year: new Date().getFullYear(),
  category: "",
  imageUrl: "",
  featured: false,
  active: true,
  date: "",
  award: "",
  position: "",
  team: "",
};

export default function AchievementsManage() {
  const [achievements, setAchievements] = useState([]);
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
      .listAchievements()
      .then((res) => setAchievements(res.data.achievements))
      .catch(() => setError("Failed to load achievements."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (achievement) => {
    setEditing(achievement);
    setForm({
      title: achievement.title,
      description: achievement.description,
      year: achievement.year,
      category: achievement.category,
      imageUrl: achievement.image || "",
      featured: achievement.featured,
      active: achievement.active,
      date: achievement.date || "",
      award: achievement.award || "",
      position: achievement.position || "",
      team: achievement.team || "",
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
      if (editing) {
        await adminApi.updateAchievement(editing.id, form);
        showToast("Achievement updated", "success");
      } else {
        await adminApi.createAchievement(form);
        showToast("Achievement created", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save achievement.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (row) => {
    try {
      await adminApi.updateAchievement(row.id, { featured: !row.featured });
      showToast(row.featured ? "Removed from featured" : "Marked as featured", "success");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update achievement.", "error");
    }
  };

  const toggleActive = async (row) => {
    try {
      await adminApi.updateAchievement(row.id, { active: !row.active });
      showToast(row.active ? "Deactivated" : "Activated", "success");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update achievement.", "error");
    }
  };

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await adminApi.deleteAchievement(deleting.id);
      showToast("Achievement deleted", "success");
      setDeleting(null);
      load();
    } catch {
      showToast("Failed to delete achievement.", "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  const filtered = achievements.filter((a) => a.title.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    { key: "title", label: "Title", render: (row) => <span className={row.active ? "" : "text-navy-400 line-through"}>{row.title}</span> },
    { key: "year", label: "Year" },
    { key: "category", label: "Category" },
    {
      key: "featured",
      label: "Featured",
      render: (row) => (row.featured ? <Star className="h-4 w-4 text-gold-300 fill-gold-300" /> : <span className="text-slate-600">—</span>),
    },
    {
      key: "active",
      label: "Status",
      render: (row) => (
        <span className={`badge ${row.active ? "bg-emerald-400/15 text-emerald-300" : "bg-white/10 text-slate-300"}`}>
          {row.active ? "Active" : "Inactive"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search achievements..." />
        </div>
        <button onClick={openCreate} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add Achievement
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
          emptyMessage="No achievements found."
          renderActions={(row) => (
            <div className="flex items-center justify-end gap-1">
              <button onClick={() => toggleActive(row)} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400" aria-label={row.active ? "Deactivate" : "Activate"} title={row.active ? "Deactivate" : "Activate"}>
                {row.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button onClick={() => toggleFeatured(row)} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-gold-300" aria-label={row.featured ? "Unfeature" : "Feature"} title={row.featured ? "Unfeature" : "Feature"}>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="max-w-lg">
        <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-navy-900">{editing ? "Edit Achievement" : "Add Achievement"}</h2>

          <ImageUploadField label="Image (optional)" category="Achievements" value={form.imageUrl} onChange={(v) => setForm((f) => ({ ...f, imageUrl: v }))} />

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
              <label className="label">Year</label>
              <input type="number" name="year" value={form.year} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Category</label>
              <input name="category" value={form.category} onChange={handleChange} className="input" required />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Date (optional)</label>
              <input type="date" name="date" value={form.date} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Award / Prize (optional)</label>
              <input name="award" value={form.award} onChange={handleChange} className="input" placeholder="e.g. 1st Place" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Position (optional)</label>
              <input name="position" value={form.position} onChange={handleChange} className="input" placeholder="e.g. Winner, Runner-up" />
            </div>
            <div>
              <label className="label">Team / Members (optional)</label>
              <input name="team" value={form.team} onChange={handleChange} className="input" placeholder="e.g. Aditi Rao, Rohan Mehta" />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
              <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500" />
              <span className="text-sm font-medium text-navy-700">Featured achievement</span>
            </label>
            <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
              <input type="checkbox" name="active" checked={form.active} onChange={handleChange} className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500" />
              <span className="text-sm font-medium text-navy-700">Active (visible on public site)</span>
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "Save Changes" : "Create Achievement"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteBusy}
        title="Delete this achievement?"
        message={`"${deleting?.title}" will be permanently removed.`}
      />
    </div>
  );
}
