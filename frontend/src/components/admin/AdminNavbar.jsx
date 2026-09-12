import { Menu, ShieldCheck } from "lucide-react";

export default function AdminNavbar({ onMenuClick, title }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/8 bg-ink-900/90 backdrop-blur px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden rounded-lg p-2 text-slate-300 hover:bg-white/5">
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-slate-50">{title}</h1>
      </div>
      <span className="hidden sm:flex items-center gap-1.5 rounded-full bg-mint-400/15 px-3 py-1.5 text-xs font-medium text-mint-300 ring-1 ring-mint-400/20">
        <ShieldCheck className="h-3.5 w-3.5" /> Authenticated Session
      </span>
    </header>
  );
}
