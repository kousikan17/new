import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Layers,
  Users,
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

  const links = [
    { label: "Dashboard", to: `${basePath}`, icon: LayoutDashboard, end: true },
    { label: "Events", to: `${basePath}/events`, icon: CalendarDays },
    { label: "Activities", to: `${basePath}/activities`, icon: Layers },
    { label: "Team", to: `${basePath}/team`, icon: Users },
    { label: "Achievements", to: `${basePath}/achievements`, icon: Award },
    { label: "Gallery", to: `${basePath}/gallery`, icon: ImageIcon },
    { label: "Website Content", to: `${basePath}/pages`, icon: FileText },
    { label: "Registrations", to: `${basePath}/registrations`, icon: ClipboardList },
    { label: "Messages", to: `${basePath}/messages`, icon: MessageSquare },
    { label: "Settings", to: `${basePath}/settings`, icon: Settings },
  ];

  return (
    <div className="flex h-full flex-col bg-ink-950 text-slate-300 border-r border-white/8">
      <div className="flex items-center gap-2.5 px-6 py-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-electric-500/15 text-electric-400 ring-1 ring-electric-500/30">
          <Cpu className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-50">Admin Portal</p>
          <p className="text-[11px] text-slate-500">CTUG Association</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive ? "bg-electric-500/15 text-electric-300" : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
              }`
            }
          >
            <link.icon className="h-5 w-5" />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/8 px-4 py-4">
        <div className="mb-3 px-1">
          <p className="text-sm font-medium text-slate-50 truncate">{admin?.name}</p>
          <p className="text-xs text-slate-500 truncate">{admin?.email}</p>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-slate-100 transition-colors"
        >
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </div>
    </div>
  );
}
