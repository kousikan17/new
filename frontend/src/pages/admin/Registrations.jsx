import { useEffect, useMemo, useState } from "react";
import { ClipboardList, Search } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import { adminApi } from "../../services/api";

const columns = [
  { key: "registrationId", label: "Registration ID" },
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "department", label: "Department" },
  { key: "year", label: "Year" },
  { key: "eventName", label: "Event" },
  { key: "date", label: "Date", render: (row) => new Date(row.date).toLocaleString() },
];

export default function Registrations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");

  const load = () => {
    setLoading(true);
    setError(null);
    adminApi
      .getRegistrationSummary()
      .then((res) => setData(res.data))
      .catch(() => setError("Failed to load registration data."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const all = data?.all || [];
  const eventOptions = useMemo(() => ["All", ...new Set(all.map((r) => r.eventName))], [all]);
  const departmentOptions = useMemo(() => ["All", ...new Set(all.map((r) => r.department).filter(Boolean))], [all]);
  const yearOptions = useMemo(() => ["All", ...new Set(all.map((r) => r.year).filter(Boolean))], [all]);

  const filtered = all.filter((r) => {
    const matchesSearch =
      !search ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase()) ||
      r.registrationId.toLowerCase().includes(search.toLowerCase());
    const matchesEvent = eventFilter === "All" || r.eventName === eventFilter;
    const matchesDept = departmentFilter === "All" || r.department === departmentFilter;
    const matchesYear = yearFilter === "All" || r.year === yearFilter;
    return matchesSearch && matchesEvent && matchesDept && matchesYear;
  });

  if (loading) return <Loader label="Loading registrations..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="card flex items-center gap-4 p-5">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-500/15 text-royal-400">
          <ClipboardList className="h-6 w-6" />
        </span>
        <div>
          <p className="text-2xl font-bold text-navy-900">{data.total}</p>
          <p className="text-sm text-navy-500">Total registrations across all events</p>
        </div>
      </div>

      {data.perEvent?.length > 0 && (
        <div className="card p-6">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Registrations per Event</h3>
          <div className="space-y-3">
            {data.perEvent.map((e) => (
              <div key={e.eventId} className="flex items-center justify-between border-b border-white/8 pb-3 last:border-0">
                <span className="text-sm text-slate-300">{e.eventName}</span>
                <span className="badge bg-royal-500/15 text-royal-400">{e.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">All Registrations</h3>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search name, email, ID..." />
          </div>
          <select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)} className="input sm:w-56">
            {eventOptions.map((o) => (
              <option key={o} value={o}>{o === "All" ? "All Events" : o}</option>
            ))}
          </select>
          <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)} className="input sm:w-44">
            {departmentOptions.map((o) => (
              <option key={o} value={o}>{o === "All" ? "All Departments" : o}</option>
            ))}
          </select>
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="input sm:w-36">
            {yearOptions.map((o) => (
              <option key={o} value={o}>{o === "All" ? "All Years" : o}</option>
            ))}
          </select>
        </div>

        <DataTable columns={columns} data={filtered.map((r) => ({ ...r, id: r.registrationId }))} emptyMessage="No registrations match these filters." />
      </div>
    </div>
  );
}
