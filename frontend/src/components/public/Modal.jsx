import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function Modal({ open, onClose, children, className = "", ariaLabel = "Dialog" }) {
  const dialogRef = useRef(null);
  const isAdmin = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers lacking <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return undefined;

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label={ariaLabel}
      onClose={() => onClose?.()}
      className={`m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-auto bg-transparent p-0 text-inherit backdrop:backdrop-blur-md ${
        isAdmin
          ? "admin-modal rounded-2xl border border-white/10 bg-ink-800 shadow-card-hover"
          : "public-theme rounded-3xl border border-[#5C49C6]/45 bg-[#0B0930]/95 shadow-[0_24px_80px_rgba(11,9,48,0.85),0_0_40px_rgba(92,73,198,0.25)]"
      } ${className}`}
    >
      {open && (
        <div className="relative">
          <button
            type="button"
            onClick={onClose}
            className={`absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              isAdmin
                ? "admin-modal-close border border-white/10 bg-ink-950/80 text-slate-200 hover:bg-ink-950 hover:text-white"
                : "border border-[#5C49C6]/40 bg-[#1A1A64]/80 text-[#A1A1B5] hover:border-[#22D3EE] hover:bg-[#2C2A89] hover:text-[#F8FAFC]"
            }`}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
          {children}
        </div>
      )}
    </dialog>,
    document.body
  );
}
