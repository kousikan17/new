import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Layers,
  Users,
  UserCheck,
  Award,
  Image as ImageIcon,
  ClipboardList,
  MessageSquare,
  Settings,
  LogOut,
  Cpu,
  FileText,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AdminSidebar({ basePath, onNavigate }) {
  const { logout, admin } = useAuth();

  const groups = [
    {
      title: "",
      links: [
        { label: "Dashboard", to: `${basePath}`, icon: LayoutDashboard, end: true },
      ]
    },
    {
      title: "CONTENT",
      links: [
        { label: "Parent Events", to: `${basePath}/parent-events`, icon: Layers },
        { label: "Events", to: `${basePath}/events`, icon: CalendarDays },
        { label: "Activities", to: `${basePath}/activities`, icon: Layers },
        { label: "Achievements", to: `${basePath}/achievements`, icon: Award },
        { label: "Gallery", to: `${basePath}/gallery`, icon: ImageIcon },
        { label: "Website Content", to: `${basePath}/pages`, icon: FileText },
      ]
    },
    {
      title: "PEOPLE",
      links: [
        { label: "Faculty", to: `${basePath}/faculty`, icon: UserCheck },
        { label: "Office Bearers", to: `${basePath}/office-bearers`, icon: Users },
      ]
    },
    {
      title: "EVENT OPERATIONS",
      links: [
        { label: "Registrations", to: `${basePath}/registrations`, icon: ClipboardList },
        { label: "Teams", to: `${basePath}/teams`, icon: Users },
      ]
    },
    {
      title: "COMMUNICATION",
      links: [
        { label: "Messages", to: `${basePath}/messages`, icon: MessageSquare },
      ]
    },
    {
      title: "SYSTEM",
      links: [
        { label: "Event Categories", to: `${basePath}/categories`, icon: Layers },
        { label: "Settings", to: `${basePath}/settings`, icon: Settings },
      ]
    }
  ];

  return (
    <div className="admin-sidebar relative flex h-full flex-col bg-ink-950 text-slate-300 border-r border-white/8">
      <div className="admin-brand flex items-center gap-3 px-6 py-6">
        <span className="admin-brand-mark flex h-10 w-10 items-center justify-center rounded-xl text-red-300">
          <Cpu className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-50">CTUG Admin</p>
          <p className="text-[11px] uppercase tracking-wider text-slate-500">Spider Command Center</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto space-y-6 px-3 py-4">
        {groups.map((group, gIdx) => (
          <div key={gIdx}>
            {group.title && (
              <h3 className="px-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                {group.title}
              </h3>
            )}
            <div className="space-y-1">
              {group.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                      `admin-nav-link flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive ? "admin-nav-link-active text-red-200" : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                    }`
                  }
                >
                  <link.icon className="h-5 w-5" />
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="admin-sidebar-footer border-t border-white/8 px-4 py-4">
        <div className="mb-3 px-1">
          <p className="text-sm font-medium text-slate-50 truncate">{admin?.name}</p>
          <p className="text-xs text-slate-500 truncate">{admin?.email}</p>
        </div>
        <button
          onClick={logout}
          className="admin-nav-link flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-slate-100 transition-colors"
        >
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </div>
    </div>
  );
}
