import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function Modal({ open, onClose, children, className = "" }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 z-[90] flex items-center justify-center p-4 backdrop-blur-sm ${window.location.pathname.startsWith('/admin') ? 'admin-modal-backdrop bg-ink-950/85' : 'public-theme bg-spider-navy/90'}`}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-h-[90vh] w-full max-w-2xl overflow-auto shadow-card-hover ${className} ${window.location.pathname.startsWith('/admin') ? 'admin-modal rounded-2xl bg-ink-800 border border-white/10' : 'card rounded-xl border border-spider-blue/30 shadow-[0_0_30px_rgba(0,87,184,0.2)]'}`}
          >
            <button
              onClick={onClose}
              className={`absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full transition-colors ${window.location.pathname.startsWith('/admin') ? 'admin-modal-close bg-ink-950/80 text-slate-200 border border-white/10 hover:bg-ink-950 hover:text-white' : 'bg-spider-navy/80 text-spider-muted border border-spider-blue/20 hover:bg-spider-blue/10 hover:text-spider-white'}`}
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
