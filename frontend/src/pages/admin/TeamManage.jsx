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

const emptyForm = { name: "", position: "", department: "", year: "", bio: "", linkedin: "", instagram: "", github: "", order: 0, imageUrl: "", active: true };

export default function TeamManage() {
  const [team, setTeam] = useState([]);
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
      .listTeam()
      .then((res) => setTeam(res.data.team))
      .catch(() => setError("Failed to load team members."))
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
      name: member.name,
      position: member.position,
      department: member.department || "",
      year: member.year || "",
      bio: member.bio || "",
      linkedin: member.linkedin || "",
      instagram: member.instagram || "",
      github: member.github || "",
      order: member.order,
      imageUrl: member.image || "",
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
        await adminApi.updateTeamMember(editing.id, form);
        showToast("Team member updated", "success");
      } else {
        await adminApi.createTeamMember(form);
        showToast("Team member added", "success");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save team member.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (row) => {
    try {
      await adminApi.updateTeamMember(row.id, { active: !row.active });
      showToast(row.active ? "Member disabled" : "Member enabled", "success");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update member.", "error");
    }
  };

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await adminApi.deleteTeamMember(deleting.id);
      showToast("Team member removed", "success");
      setDeleting(null);
      load();
    } catch {
      showToast("Failed to delete team member.", "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  const filtered = team.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()) || m.position.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    {
      key: "name",
      label: "Member",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-navy-100 flex items-center justify-center text-navy-300">
            {row.image ? <img src={resolveImageUrl(row.image)} alt="" className="h-full w-full object-cover" /> : <User className="h-5 w-5" />}
          </div>
          <span className={`font-medium ${row.active ? "text-navy-800" : "text-navy-400 line-through"}`}>{row.name}</span>
        </div>
      ),
    },
    { key: "position", label: "Position" },
    { key: "department", label: "Department" },
    { key: "order", label: "Order" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search team..." />
        </div>
        <button onClick={openCreate} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add Member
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
          emptyMessage="No team members found."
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
          <h2 className="text-lg font-bold text-navy-900">{editing ? "Edit Team Member" : "Add Team Member"}</h2>

          <ImageUploadField label="Profile Photo" category="Team" value={form.imageUrl} onChange={(v) => setForm((f) => ({ ...f, imageUrl: v }))} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Name</label>
              <input name="name" value={form.name} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Position</label>
              <input name="position" value={form.position} onChange={handleChange} className="input" required />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Department</label>
              <input name="department" value={form.department} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Year</label>
              <input name="year" value={form.year} onChange={handleChange} className="input" placeholder="e.g. Third Year" />
            </div>
            <div>
              <label className="label">Display Order</label>
              <input type="number" name="order" value={form.order} onChange={handleChange} className="input" />
            </div>
          </div>

          <div>
            <label className="label">Bio</label>
            <textarea name="bio" value={form.bio} onChange={handleChange} rows={3} className="input resize-none" />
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

          <label className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
            <input type="checkbox" name="active" checked={form.active} onChange={handleChange} className="h-4 w-4 rounded border-navy-300 text-royal-400 focus:ring-royal-500" />
            <span className="text-sm font-medium text-navy-700">Visible on public site</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "Save Changes" : "Add Member"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteBusy}
        title="Remove this team member?"
        message={`"${deleting?.name}" will be permanently removed.`}
      />
    </div>
  );
}
