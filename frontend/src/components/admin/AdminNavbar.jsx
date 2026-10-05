import { Menu, ShieldCheck, Radio } from "lucide-react";

export default function AdminNavbar({ onMenuClick, title }) {
  return (
    <header className="admin-navbar sticky top-0 z-30 flex h-[4.5rem] items-center justify-between border-b border-white/8 bg-ink-900/90 backdrop-blur px-4 sm:px-8">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="admin-icon-button lg:hidden rounded-lg p-2 text-slate-300 hover:bg-white/5" aria-label="Open admin navigation">
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <p className="admin-eyebrow hidden sm:block">CTUG ADMIN / COMMAND CENTER</p>
          <h1 className="text-lg font-semibold text-slate-50 sm:text-xl">{title}</h1>
        </div>
      </div>
      <span className="admin-session-badge hidden sm:flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium">
        <Radio className="h-3.5 w-3.5" /> Secure session
      </span>
    </header>
  );
}
