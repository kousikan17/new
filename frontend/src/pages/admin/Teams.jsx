import { useEffect, useMemo, useState } from "react";
import { Users, Search, Trash2, Plus, Edit, Loader2 } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import Modal from "../../components/public/Modal";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import { adminApi } from "../../services/api";
import { useToast } from "../../context/ToastContext";

export default function Teams() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("All");

  const [managingTeam, setManagingTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [deletingTeam, setDeletingTeam] = useState(null);

  const [newMemberForm, setNewMemberForm] = useState(null);

  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    setError(null);
    adminApi
      .getTeams()
      .then((res) => {
        const allRegs = res.data.data.all || [];
        const teamRegs = allRegs.filter((r) => r.registration_type === "team");

        const teamsMap = teamRegs.map((reg) => {
          let leader = "";
          let membersCount = 0;
          if (Array.isArray(reg.members)) {
             membersCount = reg.members.length;
             const l = reg.members.find(m => m.is_team_leader);
             if (l) leader = l.student_name;
          }
          
          return {
            team_id: reg.id,
            team_name: reg.team_name,
            event_title: reg.events?.title,
            membersCount,
            leader,
          };
        });
        
        setData(teamsMap);
      })
      .catch(() => setError("Failed to load teams data."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const eventOptions = useMemo(
    () => ["All", ...new Set(data.map((r) => r.event_title).filter(Boolean))],
    [data],
  );

  const filtered = data.filter((t) => {
    const matchesSearch =
      !search ||
      t.team_name?.toLowerCase().includes(search.toLowerCase()) ||
      t.team_id?.toLowerCase().includes(search.toLowerCase()) ||
      t.leader?.toLowerCase().includes(search.toLowerCase());
    const matchesEvent = eventFilter === "All" || t.event_title === eventFilter;
    return matchesSearch && matchesEvent;
  });

  const handleDeleteTeam = async () => {
    try {
      await adminApi.deleteTeam(deletingTeam.team_id);
      showToast("Team deleted successfully", "success");
      setDeletingTeam(null);
      if (managingTeam?.team_id === deletingTeam.team_id) {
        setManagingTeam(null);
      }
      load();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to delete team",
        "error",
      );
      setDeletingTeam(null);
    }
  };

  const openManage = async (team) => {
    setManagingTeam(team);
    setLoadingMembers(true);
    setNewMemberForm(null);
    try {
      const res = await adminApi.getTeamMembers(team.team_id);
      setMembers(res.data.data || []);
    } catch (err) {
      showToast("Failed to load members", "error");
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      await adminApi.removeTeamMember(managingTeam.team_id, memberId);
      showToast("Member removed", "success");
      setMembers(members.filter((m) => m.id !== memberId));
      load(); // refresh counts in bg
    } catch (err) {
      showToast("Failed to remove member", "error");
    }
  };

  const handleChangeLeader = async (memberId) => {
    try {
      await adminApi.changeTeamLeader(managingTeam.team_id, memberId);
      showToast("Leader changed", "success");
      setMembers(
        members.map((m) => ({ ...m, is_team_leader: m.id === memberId })),
      );
      load(); // refresh leader in bg
    } catch (err) {
      showToast("Failed to change leader", "error");
    }
  };

  const handleAddMemberSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await adminApi.addTeamMember(
        managingTeam.team_id,
        newMemberForm,
      );
      showToast("Member added", "success");
      setMembers([...members, res.data.data]);
      setNewMemberForm(null);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add member", "error");
    }
  };

  const columns = [
    { key: "team_id", label: "Team ID" },
    { key: "team_name", label: "Team Name" },
    { key: "leader", label: "Leader" },
    { key: "event_title", label: "Event" },
    { key: "membersCount", label: "Size" },
  ];

  if (loading) return <Loader label="Loading teams..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="card flex items-center gap-4 p-5">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-500/15 text-royal-400">
          <Users className="h-6 w-6" />
        </span>
        <div>
          <p className="text-2xl font-bold text-navy-900">{data.length}</p>
          <p className="text-sm text-navy-500">Total teams across all events</p>
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Manage Teams
        </h3>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
              placeholder="Search team name, ID, leader..."
            />
          </div>
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="input sm:w-56"
          >
            {eventOptions.map((o) => (
              <option key={o} value={o}>
                {o === "All" ? "All Events" : o}
              </option>
            ))}
          </select>
        </div>

        <DataTable
          columns={columns}
          data={filtered.map((r) => ({ ...r, id: r.team_id }))}
          emptyMessage="No teams match these filters."
          renderActions={(row) => (
            <div className="flex items-center justify-end gap-1">
              <button
                onClick={() => openManage(row)}
                className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400"
                title="Manage Team"
              >
                <Edit className="h-4 w-4" />
              </button>
              <button
                onClick={() => setDeletingTeam(row)}
                className="rounded-lg p-2 text-navy-500 hover:bg-red-400/15 hover:text-red-600"
                title="Delete Team"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        />
      </div>

      <ConfirmDialog
        open={!!deletingTeam}
        title="Delete Team"
        message={`Are you sure you want to delete ${deletingTeam?.team_name}? This will remove all members from the team.`}
        confirmLabel="Delete Team"
        onConfirm={handleDeleteTeam}
        onCancel={() => setDeletingTeam(null)}
        destructive
      />

      <Modal
        open={!!managingTeam}
        onClose={() => setManagingTeam(null)}
        className="max-w-3xl"
      >
        <div className="flex flex-col max-h-[90vh]">
          <div className="p-6 sm:px-8 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10 rounded-t-2xl">
            <div>
              <h2 className="text-xl font-bold text-navy-900">
                {managingTeam?.team_name}
              </h2>
              <p className="text-sm text-slate-500">
                {managingTeam?.team_id} &middot; {managingTeam?.event_title}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setManagingTeam(null)}
              className="btn-outline"
            >
              Close
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8 bg-slate-50/50">
            {loadingMembers ? (
              <Loader2 className="w-6 h-6 animate-spin text-navy-400 mx-auto" />
            ) : (
              <>
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 font-medium">Member</th>
                        <th className="px-4 py-3 font-medium">Contact</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {members.map((m) => (
                        <tr key={m.id}>
                          <td className="px-4 py-3 font-medium text-navy-900">
                            {m.student_name}
                          </td>
                          <td className="px-4 py-3 text-slate-500">
                            {m.email}
                          </td>
                          <td className="px-4 py-3">
                            {m.is_team_leader ? (
                              <span className="badge bg-gold-100 text-gold-700">
                                Leader
                              </span>
                            ) : (
                              <span className="badge bg-slate-100 text-slate-600">
                                Member
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {!m.is_team_leader && (
                              <button
                                onClick={() => handleChangeLeader(m.id)}
                                className="text-xs font-medium text-royal-600 hover:text-royal-800 mr-3"
                              >
                                Make Leader
                              </button>
                            )}
                            {members.length > 1 && (
                              <button
                                onClick={() => handleRemoveMember(m.id)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4 inline" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Add Member Form */}
                {!newMemberForm ? (
                  <button
                    onClick={() =>
                      setNewMemberForm({
                        student_name: "",
                        email: "",
                        phone: "",
                        department: "",
                        academic_year: "",
                      })
                    }
                    className="btn-outline w-full border-dashed"
                  >
                    <Plus className="w-4 h-4 mr-1.5" /> Add Member
                  </button>
                ) : (
                  <form
                    onSubmit={handleAddMemberSubmit}
                    className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
                  >
                    <h4 className="font-semibold text-navy-900 mb-2">
                      New Member Details
                    </h4>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="label">Name</label>
                        <input
                          required
                          className="input"
                          value={newMemberForm.student_name}
                          onChange={(e) =>
                            setNewMemberForm({
                              ...newMemberForm,
                              student_name: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="label">Email</label>
                        <input
                          required
                          type="email"
                          className="input"
                          value={newMemberForm.email}
                          onChange={(e) =>
                            setNewMemberForm({
                              ...newMemberForm,
                              email: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="label">Phone</label>
                        <input
                          required
                          className="input"
                          value={newMemberForm.phone}
                          onChange={(e) =>
                            setNewMemberForm({
                              ...newMemberForm,
                              phone: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="label">Student ID (Optional)</label>
                        <input
                          className="input"
                          value={newMemberForm.student_id || ""}
                          onChange={(e) =>
                            setNewMemberForm({
                              ...newMemberForm,
                              student_id: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="label">Department</label>
                        <input
                          required
                          className="input"
                          value={newMemberForm.department}
                          onChange={(e) =>
                            setNewMemberForm({
                              ...newMemberForm,
                              department: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="label">Year</label>
                        <select
                          required
                          className="input"
                          value={newMemberForm.academic_year}
                          onChange={(e) =>
                            setNewMemberForm({
                              ...newMemberForm,
                              academic_year: e.target.value,
                            })
                          }
                        >
                          <option value="">Select Year</option>
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end mt-2">
                      <button
                        type="button"
                        onClick={() => setNewMemberForm(null)}
                        className="btn-outline text-sm"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn-primary text-sm">
                        Add Member
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
