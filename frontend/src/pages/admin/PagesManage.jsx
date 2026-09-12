import { useEffect, useState } from "react";
import { Pencil, Eye, EyeOff, Loader2 } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import ImageUploadField from "../../components/admin/ImageUploadField";
import Modal from "../../components/public/Modal";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import { adminApi } from "../../services/api";
import { useToast } from "../../context/ToastContext";

const PAGE_LABELS = {
  home: "Home",
  about: "About",
  contact: "Contact",
  events: "Events",
  activities: "Activities",
  team: "Team",
  achievements: "Achievements",
  gallery: "Gallery",
};

const emptyForm = { title: "", subtitle: "", description: "", image: "", buttonText: "", buttonUrl: "", active: true };

export default function PagesManage() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    setError(null);
    adminApi
      .getPages()
      .then((res) => setPages(res.data.pages))
      .catch(() => setError("Failed to load page content. Make sure the Apps Script deployment includes the Pages CMS actions."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openEdit = (page) => {
    setEditing(page);
    setForm({
      title: page.title || "",
      subtitle: page.subtitle || "",
      description: page.description || "",
      image: page.image || "",
      buttonText: page.buttonText || "",
      buttonUrl: page.buttonUrl || "",
      active: page.active,
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updatePage(editing.id, { ...form, imageUrl: form.image });
      showToast("Page content updated", "success");
      setEditing(null);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save page content.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (page) => {
    try {
      await adminApi.updatePage(page.id, { active: !page.active });
      showToast(!page.active ? "Section activated" : "Section deactivated", "success");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update section.", "error");
    }
  };

  const columns = [
    { key: "id", label: "Section", render: (row) => <span className="font-medium text-navy-800">{PAGE_LABELS[row.id] || row.id}</span> },
    { key: "title", label: "Title", render: (row) => row.title || <span className="text-slate-500">—</span> },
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
      <div>
        <h1 className="text-lg font-bold text-navy-900">Website Content</h1>
        <p className="text-sm text-navy-500">
          Edit the hero/intro text for each public page section. Changes appear on the live site immediately — no code changes or rebuild needed.
        </p>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <DataTable
          columns={columns}
          data={pages}
          renderActions={(row) => (
            <div className="flex items-center justify-end gap-1">
              <button
                onClick={() => toggleActive(row)}
                className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400"
                aria-label={row.active ? "Deactivate" : "Activate"}
                title={row.active ? "Deactivate" : "Activate"}
              >
                {row.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button onClick={() => openEdit(row)} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400" aria-label="Edit">
                <Pencil className="h-4 w-4" />
              </button>
            </div>
          )}
        />
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} className="max-w-2xl">
        <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-navy-900">Edit {editing && (PAGE_LABELS[editing.id] || editing.id)} Content</h2>

          <ImageUploadField label="Section Image (optional)" category="Gallery" value={form.image} onChange={(v) => setForm((f) => ({ ...f, image: v }))} />

          <div>
            <label className="label">Title</label>
            <input name="title" value={form.title} onChange={handleChange} className="input" />
          </div>
          <div>
            <label className="label">Subtitle</label>
            <input name="subtitle" value={form.subtitle} onChange={handleChange} className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={4} className="input resize-none" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Button Text (optional)</label>
              <input name="buttonText" value={form.buttonText} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Button Link (optional)</label>
              <input name="buttonUrl" value={form.buttonUrl} onChange={handleChange} className="input" placeholder="/events" />
            </div>
          </div>
          <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
            <input type="checkbox" name="active" checked={form.active} onChange={handleChange} className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500" />
            <span className="text-sm font-medium text-navy-700">Active (visible on the public site)</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
