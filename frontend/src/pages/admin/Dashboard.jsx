import { useEffect, useState } from "react";
import { CalendarDays, CalendarClock, Users, UserCheck, Image as ImageIcon, ClipboardList, MessageSquareWarning, Activity } from "lucide-react";
import DashboardCard from "../../components/admin/DashboardCard";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import { adminApi } from "../../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [registrations, setRegistrations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    adminApi
      .getDashboardStats()
      .then((res) => {
        const payload = res.data.data;
        setStats(payload.stats);
        setRegistrations(payload.recentRegistrations);
      })
      .catch(() => setError("Failed to load dashboard statistics."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) return <Loader label="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!stats) return <ErrorState message="No data available." onRetry={load} />;

  return (
    <div className="admin-dashboard space-y-8">
      <div className="admin-page-intro">
        <p className="admin-eyebrow">CTUG ADMIN / LIVE OPERATIONS</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">Command Center</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">Monitor events, people, registrations, and operational signals from one secure workspace.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard icon={CalendarDays} label="Total Events" value={stats.totalEvents ?? 0} accent="royal" />
        <DashboardCard icon={Activity} label="Active Events" value={stats.upcomingEvents ?? 0} accent="red" />
        <DashboardCard icon={ClipboardList} label="Registrations" value={stats.totalRegistrations ?? 0} accent="gold" />
        <DashboardCard icon={Users} label="People" value={(stats.totalFaculty ?? 0) + (stats.totalOfficeBearers ?? 0)} accent="emerald" />
        <DashboardCard icon={CalendarClock} label="Published Events" value={stats.publishedEvents ?? 0} accent="emerald" />
        <DashboardCard icon={Users} label="Faculty" value={stats.totalFaculty ?? 0} accent="emerald" />
        <DashboardCard icon={UserCheck} label="Office Bearers" value={stats.totalOfficeBearers ?? 0} accent="royal" />
        <DashboardCard icon={ImageIcon} label="Gallery Items" value={stats.totalGalleryItems ?? 0} accent="gold" />
        <DashboardCard icon={MessageSquareWarning} label="Unread Messages" value={stats.unreadMessages ?? 0} accent="red" />
      </div>

      {registrations && registrations.length > 0 && (
        <div className="card p-6">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Recent Registrations</h3>
          <div className="space-y-3">
            {registrations.map((e) => (
              <div key={e.id} className="flex items-center justify-between border-b border-white/8 pb-3 last:border-0">
                <span className="text-sm text-slate-300">{e.student_name} <span className="text-slate-500 text-xs ml-2">({e.events?.title})</span></span>
                <span className="badge bg-royal-500/15 text-royal-400">
                  {new Date(e.registered_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

