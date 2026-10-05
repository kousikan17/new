import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Loader2, User, Eye, EyeOff } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import ImageUploadField from "../../components/admin/ImageUploadField";
import Modal from "../../components/public/Modal";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import { adminApi, resolveImageUrl } from "../../services/api";
import { useToast } from "../../context/ToastContext";

const emptyForm = { full_name: "", registration_number: "", department: "", academic_year: "", batch: "", position_title: "", email: "", phone: "", bio: "", linkedin: "", instagram: "", github: "", display_order: 0, profile_image: "", leadership_status: false, active: true };

export default function OfficeBearersManage() {
  const [officeBearers, setOfficeBearers] = useState([]);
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
      .listOfficeBearers()
      .then((res) => setOfficeBearers(res.data.data))
      .catch(() => setError("Failed to load officeBearers."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (member) => {
    setEditing(member);
    setForm({
      full_name: member.full_name,
      registration_number: member.registration_number || "",
      department: member.department || "",
      academic_year: member.academic_year || "",
      batch: member.batch || "",
      position_title: member.position_title || "",
      email: member.email || "",
      phone: member.phone || "",
      bio: member.bio || "",
      linkedin: member.linkedin || "",
      instagram: member.instagram || "",
      github: member.github || "",
      display_order: member.display_order,
      profile_image: member.profile_image || "",
      leadership_status: member.leadership_status || false,
      active: member.active,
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
        await adminApi.updateOfficeBearer(editing.id, form);
        showToast("officeBearer updated", "success");
      } else {
        await adminApi.createOfficeBearer(form);
        showToast("officeBearer added", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save officeBearer.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (row) => {
    try {
      await adminApi.updateOfficeBearer(row.id, { active: !row.active });
      showToast(row.active ? "officeBearer disabled" : "officeBearer enabled", "success");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update member.", "error");
    }
  };

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await adminApi.deleteOfficeBearer(deleting.id);
      showToast("officeBearer removed", "success");
      setDeleting(null);
      load();
    } catch {
      showToast("Failed to delete officeBearer.", "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  const filtered = officeBearers.filter((m) => m.full_name.toLowerCase().includes(search.toLowerCase()) || (m.position_title && m.position_title.toLowerCase().includes(search.toLowerCase())));

  const columns = [
    {
      key: "full_name",
      label: "officeBearer",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-navy-100 flex items-center justify-center text-navy-300">
            {row.profile_image ? <img src={resolveImageUrl(row.profile_image)} alt="" className="h-full w-full object-cover" /> : <User className="h-5 w-5" />}
          </div>
          <span className={`font-medium ${row.active ? "text-navy-800" : "text-navy-400 line-through"}`}>{row.full_name}</span>
        </div>
      ),
    },
    { key: "position_title", label: "Position" },
    { key: "department", label: "Department" },
    { key: "display_order", label: "Order" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search officeBearers..." />
        </div>
        <button onClick={openCreate} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add officeBearer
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
          emptyMessage="No officeBearers found."
          renderActions={(row) => (
            <div className="flex items-center justify-end gap-1">
              <button onClick={() => toggleActive(row)} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400" aria-label={row.active ? "Disable" : "Enable"} title={row.active ? "Disable" : "Enable"}>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="max-w-xl">
        <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-navy-900">{editing ? "Edit officeBearer" : "Add officeBearer"}</h2>

          <ImageUploadField label="Profile Photo" category="officeBearers" value={form.profile_image} onChange={(v) => setForm((f) => ({ ...f, profile_image: v }))} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Full Name</label>
              <input name="full_name" value={form.full_name} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Position Title</label>
              <input name="position_title" value={form.position_title} onChange={handleChange} className="input" placeholder="e.g. President, Member" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Department</label>
              <input name="department" value={form.department} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Academic Year</label>
              <input name="academic_year" value={form.academic_year} onChange={handleChange} className="input" placeholder="e.g. Third Year" />
            </div>
            <div>
              <label className="label">Batch</label>
              <input name="batch" value={form.batch} onChange={handleChange} className="input" placeholder="e.g. 2026" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Reg Number</label>
              <input name="registration_number" value={form.registration_number} onChange={handleChange} className="input" />
            </div>
          </div>

          <div>
            <label className="label">Bio</label>
            <textarea name="bio" value={form.bio} onChange={handleChange} rows={2} className="input resize-none" />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">LinkedIn URL</label>
              <input name="linkedin" value={form.linkedin} onChange={handleChange} className="input" placeholder="https://" />
            </div>
            <div>
              <label className="label">Instagram URL</label>
              <input name="instagram" value={form.instagram} onChange={handleChange} className="input" placeholder="https://" />
            </div>
            <div>
              <label className="label">GitHub URL</label>
              <input name="github" value={form.github} onChange={handleChange} className="input" placeholder="https://" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
              <input type="checkbox" name="active" checked={form.active} onChange={handleChange} className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500" />
              <span className="text-sm font-medium text-navy-700">Visible on public site</span>
            </label>
            <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
              <input type="checkbox" name="leadership_status" checked={form.leadership_status} onChange={handleChange} className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500" />
              <span className="text-sm font-medium text-navy-700">Leadership Status</span>
            </label>
          </div>

          <div>
            <label className="label">Display Order</label>
            <input type="number" name="display_order" value={form.display_order} onChange={handleChange} className="input" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "Save Changes" : "Add officeBearer"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteBusy}
        title="Remove this officeBearer?"
        message={`"${deleting?.full_name}" will be permanently removed.`}
      />
    </div>
  );
}



