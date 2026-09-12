import { useEffect, useState } from "react";
import { CalendarDays, CalendarClock, CalendarX, Users, UserCheck, Award, Image as ImageIcon, ClipboardList, MessageSquareWarning, Info } from "lucide-react";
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
        setStats(res.data.stats);
        setRegistrations(res.data.registrations);
      })
      .catch(() => setError("Failed to load dashboard statistics."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) return <Loader label="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard icon={CalendarDays} label="Total Events" value={stats.totalEvents} accent="royal" />
        <DashboardCard icon={CalendarClock} label="Active Events" value={stats.activeEvents ?? "—"} accent="emerald" />
        <DashboardCard icon={CalendarX} label="Inactive Events" value={stats.inactiveEvents ?? "—"} accent="red" />
        <DashboardCard icon={CalendarClock} label="Upcoming Events" value={stats.upcomingEvents} accent="gold" />
        <DashboardCard icon={Users} label="Team Members" value={stats.teamMembers} accent="emerald" />
        <DashboardCard icon={UserCheck} label="Total Team Members" value={stats.totalTeamMembers ?? "—"} accent="royal" />
        <DashboardCard icon={Award} label="Achievements" value={stats.achievements} accent="royal" />
        <DashboardCard icon={ImageIcon} label="Gallery Images" value={stats.galleryImages} accent="gold" />
        <DashboardCard icon={ClipboardList} label="Total Registrations" value={stats.totalRegistrations} accent="emerald" />
        <DashboardCard icon={MessageSquareWarning} label="Unread Messages" value={stats.unreadMessages} accent="red" />
        <DashboardCard icon={MessageSquareWarning} label="Total Messages" value={stats.totalMessages} accent="royal" />
      </div>

      {!registrations?.available && (
        <div className="flex items-start gap-3 rounded-xl bg-gold-400/10 border border-gold-400/30 px-4 py-3 text-sm text-slate-300">
          <Info className="h-4 w-4 mt-0.5 shrink-0 text-gold-300" />
          <span>
            Registration data is powered by Google Sheets via Apps Script, proxied through the Express backend. Make
            sure <code className="rounded bg-ink-950/60 px-1.5 py-0.5 text-xs text-gold-200">backend/.env</code>'s{" "}
            <code className="rounded bg-ink-950/60 px-1.5 py-0.5 text-xs text-gold-200">APPS_SCRIPT_URL</code> is set to
            see live registration counts here.
          </span>
        </div>
      )}

      {registrations?.perEvent?.length > 0 && (
        <div className="card p-6">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Registrations per Event</h3>
          <div className="space-y-3">
            {registrations.perEvent.map((e) => (
              <div key={e.eventId} className="flex items-center justify-between border-b border-white/8 pb-3 last:border-0">
                <span className="text-sm text-slate-300">{e.eventName}</span>
                <span className="badge bg-royal-500/15 text-royal-400">{e.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
