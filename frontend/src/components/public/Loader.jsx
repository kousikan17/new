export default function Loader({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-navy-100 border-t-royal-500" />
      <p className="text-sm text-navy-500">{label}</p>
    </div>
  );
}
