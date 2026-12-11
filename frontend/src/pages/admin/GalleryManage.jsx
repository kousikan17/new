import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2, Image as ImageIcon, Eye, EyeOff } from "lucide-react";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import ImageUploadField from "../../components/admin/ImageUploadField";
import Modal from "../../components/public/Modal";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import { adminApi, resolveImageUrl } from "../../services/api";
import { useToast } from "../../context/ToastContext";

const CATEGORIES = ["Events", "Workshops", "Competitions", "Team", "Activities"];
const emptyForm = { title: "", category: CATEGORIES[0], image_url: "", active: true };

export default function GalleryManage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
      .listGallery()
      .then((res) => setItems(res.data.data))
      .catch(() => setError("Failed to load gallery."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || "",
      category: item.category || CATEGORIES[0],
      image_url: item.image_url || "",
      active: item.active ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.image_url) {
      showToast("Please provide an image URL.", "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateGalleryItem(editing.id, form);
        showToast("Gallery item updated", "success");
      } else {
        await adminApi.createGalleryItem(form);
        showToast("Image added", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save gallery item.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item) => {
    try {
      await adminApi.updateGalleryItem(item.id, { active: !item.active });
      showToast(item.active ? "Deactivated" : "Activated", "success");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update image.", "error");
    }
  };

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await adminApi.deleteGalleryItem(deleting.id);
      showToast("Image deleted", "success");
      setDeleting(null);
      load();
    } catch {
      showToast("Failed to delete image.", "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Image
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState icon={ImageIcon} title="No images yet" message="Add your first gallery image to get started." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className={`group relative aspect-square overflow-hidden rounded-xl bg-navy-100 ${item.active ? "" : "opacity-50"}`}>
              <img src={resolveImageUrl(item.image_url)} alt={item.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-ink-950/80 via-transparent to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="ml-auto flex gap-1.5">
                  <button
                    onClick={() => toggleActive(item)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-ink-900 hover:bg-white"
                    aria-label={item.active ? "Deactivate" : "Activate"}
                    title={item.active ? "Deactivate" : "Activate"}
                  >
                    {item.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <button onClick={() => openEdit(item)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-ink-900 hover:bg-white" aria-label="Edit">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => setDeleting(item)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-red-600 hover:bg-white" aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div>
                  <p className="text-xs font-medium text-white">{item.title}</p>
                  <span className="badge bg-white/20 text-white text-[10px]">{item.category}</span>
                  {!item.active && <span className="badge bg-red-400/20 text-red-200 text-[10px] ml-1">Inactive</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="max-w-md">
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-navy-900">{editing ? "Edit Gallery Image" : "Add Gallery Image"}</h2>

          <ImageUploadField category="Gallery" value={form.image_url} onChange={(v) => setForm((f) => ({ ...f, image_url: v }))} />

          <div>
            <label className="label">Title</label>
            <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="input" required />
          </div>

          <div>
            <label className="label">Category</label>
            <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="input">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500"
            />
            <span className="text-sm font-medium text-navy-700">Active (visible on public site)</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "Save Changes" : "Add Image"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteBusy}
        title="Delete this image?"
        message="This action cannot be undone."
      />
    </div>
  );
}

