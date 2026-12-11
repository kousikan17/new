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

const emptyForm = { full_name: "", designation: "", department: "", faculty_role: "", email: "", phone: "", qualification: "", specialization: "", bio: "", linkedin: "", display_order: 0, profile_image: "", active: true };

export default function FacultyManage() {
  const [faculty, setFaculty] = useState([]);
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
      .listFaculty()
      .then((res) => setFaculty(res.data.data))
      .catch(() => setError("Failed to load faculty."))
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
      designation: member.designation || "",
      department: member.department || "",
      faculty_role: member.faculty_role || "",
      email: member.email || "",
      phone: member.phone || "",
      qualification: member.qualification || "",
      specialization: member.specialization || "",
      bio: member.bio || "",
      linkedin: member.linkedin || "",
      display_order: member.display_order,
      profile_image: member.profile_image || "",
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
      const payload = { ...form, display_order: Number(form.display_order) || 0 };
      if (editing) {
        await adminApi.updateFaculty(editing.id, payload);
        showToast("Faculty updated", "success");
      } else {
        await adminApi.createFaculty(payload);
        showToast("Faculty added", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save faculty.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (row) => {
    try {
      await adminApi.updateFaculty(row.id, { active: !row.active });
      showToast(row.active ? "Faculty disabled" : "Faculty enabled", "success");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update member.", "error");
    }
  };

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await adminApi.deleteFaculty(deleting.id);
      showToast("Faculty removed", "success");
      setDeleting(null);
      load();
    } catch {
      showToast("Failed to delete faculty.", "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  const filtered = faculty.filter((m) => m.full_name.toLowerCase().includes(search.toLowerCase()) || (m.faculty_role && m.faculty_role.toLowerCase().includes(search.toLowerCase())));

  const columns = [
    {
      key: "full_name",
      label: "Faculty",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-navy-100 flex items-center justify-center text-navy-300">
            {row.profile_image ? <img src={resolveImageUrl(row.profile_image)} alt="" className="h-full w-full object-cover" /> : <User className="h-5 w-5" />}
          </div>
          <span className={`font-medium ${row.active ? "text-navy-800" : "text-navy-400 line-through"}`}>{row.full_name}</span>
        </div>
      ),
    },
    { key: "faculty_role", label: "Role" },
    { key: "department", label: "Department" },
    { key: "display_order", label: "Order" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search faculty..." />
        </div>
        <button onClick={openCreate} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add Faculty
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
          emptyMessage="No faculty found."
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="max-w-lg">
        <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-navy-900">{editing ? "Edit Faculty" : "Add Faculty"}</h2>

          <ImageUploadField label="Profile Photo" category="Faculty" value={form.profile_image} onChange={(v) => setForm((f) => ({ ...f, profile_image: v }))} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Full Name</label>
              <input name="full_name" value={form.full_name} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Role (e.g. Faculty Advisor)</label>
              <input name="faculty_role" value={form.faculty_role} onChange={handleChange} className="input" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Designation</label>
              <input name="designation" value={form.designation} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Department</label>
              <input name="department" value={form.department} onChange={handleChange} className="input" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input" />
            </div>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Qualification</label>
              <input name="qualification" value={form.qualification} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Specialization</label>
              <input name="specialization" value={form.specialization} onChange={handleChange} className="input" />
            </div>
          </div>

          <div>
            <label className="label">Display Order</label>
            <input type="number" name="display_order" value={form.display_order} onChange={handleChange} className="input" />
          </div>

          <div>
            <label className="label">Bio</label>
            <textarea name="bio" value={form.bio} onChange={handleChange} rows={3} className="input resize-none" />
          </div>

          <div>
            <label className="label">LinkedIn URL</label>
            <input name="linkedin" value={form.linkedin} onChange={handleChange} className="input" placeholder="https://" />
          </div>

          <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
            <input type="checkbox" name="active" checked={form.active} onChange={handleChange} className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500" />
            <span className="text-sm font-medium text-navy-700">Visible on public site</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "Save Changes" : "Add Faculty"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteBusy}
        title="Remove this faculty?"
        message={`"${deleting?.full_name}" will be permanently removed.`}
      />
    </div>
  );
}

