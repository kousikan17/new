import { Inbox } from "lucide-react";

export default function EmptyState({ title = "Nothing here yet", message = "Check back soon.", icon: Icon = Inbox }) {
  const isAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-32 text-center bg-ink-900 rounded-2xl border border-white/5 mt-8">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-800 text-slate-400">
          <Icon className="h-8 w-8 opacity-70" />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-slate-200 mb-2">{title}</h3>
          <p className="max-w-sm text-slate-400 text-base mx-auto">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-32 text-center bg-spider-navy rounded-[24px] border border-spider-blue/20 mt-8 shadow-[0_0_20px_rgba(0,87,184,0.1)]">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-spider-blue/10 text-spider-blue-bright border border-spider-blue/30">
        <Icon className="h-8 w-8 opacity-70" />
      </div>
      <div>
        <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-spider-white mb-2 italic">{title}</h3>
        <p className="max-w-sm text-spider-muted font-body text-base mx-auto">{message}</p>
      </div>
    </div>
  );
}
