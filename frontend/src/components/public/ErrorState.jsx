import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-400/15 text-red-400">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <p className="max-w-sm text-sm text-navy-600">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-outline">
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  );
}
