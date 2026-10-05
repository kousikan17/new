export default function Loader({ label = "Loading..." }) {
  const isAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-32">
        <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-white/5 border-t-blue-500" />
        <p className="text-sm font-medium text-slate-400">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-32">
      <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-spider-blue/20 border-t-spider-blue-bright" />
      <p className="text-sm font-semibold uppercase tracking-widest text-spider-muted/50">{label}</p>
    </div>
  );
}
