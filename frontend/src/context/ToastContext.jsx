import { createContext, useContext, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "success") => {
      const id = ++idCounter;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), 4500);
    },
    [removeToast]
  );

  const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || "/admin";
  const isAdmin =
    typeof window !== "undefined" &&
    (window.location.pathname.startsWith(ADMIN_PATH) || window.location.pathname.startsWith("/admin"));

  const icons = isAdmin
    ? {
        success: <CheckCircle2 className="h-5 w-5 text-[#22D3EE]" />,
        error: <XCircle className="h-5 w-5 text-[#F43F75]" />,
        info: <Info className="h-5 w-5 text-[#5C49C6]" />,
      }
    : {
        success: <CheckCircle2 className="h-5 w-5 text-[#5B4632]" />,
        error: <XCircle className="h-5 w-5 text-[#B91C1C]" />,
        info: <Info className="h-5 w-5 text-[#C8792C]" />,
      };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className="admin-toast-region fixed top-4 right-4 z-[1100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              className={`admin-toast admin-toast-${t.type} flex items-start gap-3 rounded-2xl px-4 py-3.5 shadow-card-hover ${
                isAdmin
                  ? "border border-white/10 bg-ink-800 backdrop-blur-xl"
                  : "border border-[#E8DCC8] bg-[#FFFFFF] shadow-[0_14px_32px_rgba(91,70,50,0.16)]"
              }`}
            >
              {icons[t.type]}
              <p className={`flex-1 text-sm ${isAdmin ? "text-[#F8FAFC]" : "text-[#29231D]"}`}>{t.message}</p>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className={isAdmin ? "text-[#A1A1B5] hover:text-[#F8FAFC]" : "text-[#756B60] hover:text-[#5B4632]"}
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
