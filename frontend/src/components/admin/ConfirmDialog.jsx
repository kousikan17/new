import { AlertTriangle, Loader2 } from "lucide-react";
import Modal from "../public/Modal";

export default function ConfirmDialog({ open, onClose, onConfirm, title = "Are you sure?", message, loading }) {
  return (
    <Modal open={open} onClose={onClose} className="max-w-sm">
      <div className="p-6 text-center">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-400/15 text-red-400">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h3 className="text-lg font-semibold text-navy-900 mb-2">{title}</h3>
        <p className="text-sm text-navy-500 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-outline flex-1" disabled={loading}>
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="btn flex-1 bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
