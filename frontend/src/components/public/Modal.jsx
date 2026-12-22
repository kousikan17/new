import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || "/admin";

export default function Modal({ open, onClose, children, className = "", ariaLabel = "Dialog" }) {
  const dialogRef = useRef(null);
  const isAdmin =
    typeof window !== "undefined" &&
    (window.location.pathname.startsWith(ADMIN_PATH) ||
      window.location.pathname.startsWith("/admin"));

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
          : "public-theme rounded-2xl border border-[#E8DCC8] bg-[#FFFFFF] text-[#29231D] shadow-xl"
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
                : "border border-[#E8DCC8] bg-[#FFFAF2] text-[#5B4632] hover:border-[#C8792C] hover:bg-[#F4D9A0]"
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
