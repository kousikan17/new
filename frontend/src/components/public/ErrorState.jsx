import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorState({ message = "Something went wrong.", onRetry }) {
  const isAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-32 text-center bg-ink-900 rounded-2xl border border-red-500/10 mt-8">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 text-red-400">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <div>
          <p className="max-w-sm text-red-400 text-base mx-auto mb-6">{message}</p>
          {onRetry && (
            <button onClick={onRetry} className="btn-outline border-red-500/20 text-red-400 hover:bg-red-500/20">
              <RefreshCw className="h-4 w-4 mr-2" /> Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-32 text-center bg-spider-navy rounded-[24px] border border-spider-red/20 mt-8 shadow-[0_0_20px_rgba(225,6,0,0.1)]">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-spider-red/10 text-spider-red border border-spider-red/30">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <div>
        <p className="max-w-sm text-spider-red/80 font-body text-base mx-auto mb-6">{message}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn-outline border-spider-red/30 text-spider-red hover:bg-spider-red hover:text-spider-white shadow-[0_0_10px_rgba(225,6,0,0.2)]">
            <RefreshCw className="h-4 w-4 mr-2" /> Try again
          </button>
        )}
      </div>
    </div>
  );
}
