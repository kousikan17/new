import { Inbox } from "lucide-react";

export default function EmptyState({ title = "Nothing here yet", message = "Check back soon.", icon: Icon = Inbox }) {
  const isAdmin = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");

  if (isAdmin) {
    return (
      <div className="mt-8 flex flex-col items-center justify-center gap-6 rounded-2xl border border-white/5 bg-ink-900 py-32 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-800 text-slate-400">
          <Icon className="h-8 w-8 opacity-70" />
        </div>
        <div>
          <h3 className="mb-2 text-xl font-semibold text-slate-200">{title}</h3>
          <p className="mx-auto max-w-sm text-base text-slate-400">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="nexus-card mt-6 flex flex-col items-center justify-center gap-5 px-6 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#5C49C6]/40 bg-[#453AA4]/20 text-[#22D3EE] shadow-[0_0_24px_rgba(34,211,238,0.18)]">
        <Icon className="h-7 w-7" />
      </div>
      <div>
        <h3 className="font-display mb-2 text-2xl font-bold text-[#F8FAFC]">{title}</h3>
        <p className="mx-auto max-w-md text-sm sm:text-base text-[#A1A1B5]">{message}</p>
      </div>
    </div>
  );
}
