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

  const icons = {
    success: <CheckCircle2 className="h-5 w-5 text-[#22D3EE]" />,
    error: <XCircle className="h-5 w-5 text-[#F43F75]" />,
    info: <Info className="h-5 w-5 text-[#5C49C6]" />,
  };

  const isAdmin = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");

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
              className={`admin-toast admin-toast-${t.type} flex items-start gap-3 rounded-2xl px-4 py-3.5 backdrop-blur-xl shadow-card-hover ${
                isAdmin
                  ? "border border-white/10 bg-ink-800"
                  : "border border-[#5C49C6]/45 bg-[#0B0930]/92 shadow-[0_14px_40px_rgba(11,9,48,0.85)]"
              }`}
            >
              {icons[t.type]}
              <p className="flex-1 text-sm text-[#F8FAFC]">{t.message}</p>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="text-[#A1A1B5] hover:text-[#F8FAFC]"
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
