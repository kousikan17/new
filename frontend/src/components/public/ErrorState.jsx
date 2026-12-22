import { AlertTriangle, RefreshCw } from "lucide-react";

const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || "/admin";

export default function ErrorState({ message = "Something went wrong.", onRetry }) {
  const isAdmin =
    typeof window !== "undefined" &&
    (window.location.pathname.startsWith(ADMIN_PATH) ||
      window.location.pathname.startsWith("/admin"));

  if (isAdmin) {
    return (
      <div className="mt-8 flex flex-col items-center justify-center gap-6 rounded-2xl border border-red-500/10 bg-ink-900 py-32 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 text-red-400">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <div>
          <p className="mx-auto mb-6 max-w-sm text-base text-red-400">{message}</p>
          {onRetry && (
            <button onClick={onRetry} className="btn-outline border-red-500/20 text-red-400 hover:bg-red-500/20">
              <RefreshCw className="mr-2 h-4 w-4" /> Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="nexus-card mt-6 flex flex-col items-center justify-center gap-5 border-red-200 px-6 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-700">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <div>
        <p className="mx-auto mb-6 max-w-md text-base text-[#29231D]">{message}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn btn-outline">
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
        )}
      </div>
    </div>
  );
}
