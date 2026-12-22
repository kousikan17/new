const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || "/admin";

export default function Loader({ label = "Loading..." }) {
  const isAdmin =
    typeof window !== "undefined" &&
    (window.location.pathname.startsWith(ADMIN_PATH) ||
      window.location.pathname.startsWith("/admin"));

  if (isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-32">
        <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-white/5 border-t-blue-500" />
        <p className="text-sm font-medium text-slate-400">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24" role="status" aria-live="polite">
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-2 border-[#E8DCC8]" />
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-transparent border-t-[#C8792C] border-r-[#5B4632]" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#756B60]">{label}</p>
    </div>
  );
}
