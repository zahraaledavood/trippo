"use client";

import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  children: ReactNode;
  /** Sticky action bar at the bottom. */
  footer?: ReactNode;
  /**
   * "bottom": slides up from the bottom (mobile pickers).
   * "panel": full screen on phones, a panel hanging from the top on larger screens.
   */
  variant?: "bottom" | "panel";
};

/**
 * Modal sheet on the native <dialog> element: focus trapping, Escape and the top layer
 * come from the browser, so no dialog library is needed.
 */
export function Sheet({ open, onClose, title, closeLabel, children, footer, variant = "bottom" }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const shape =
    variant === "bottom"
      ? "inset-x-0 bottom-0 top-auto max-h-[88dvh] w-full rounded-t-3xl"
      : "inset-0 h-dvh max-h-none w-full md:bottom-auto md:h-auto md:max-h-none md:overflow-visible md:rounded-b-3xl";

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the <dialog> itself.
        if (event.target === event.currentTarget) onClose();
      }}
      className={`fixed m-0 max-w-none flex-col bg-white p-0 text-ink shadow-[0_-10px_40px_rgba(30,36,48,0.18)] backdrop:bg-ink/40 open:flex ${shape}`}
    >
      <div className="shrink-0 border-b border-line px-4 py-2.5 sm:px-6">
        <div className={`mx-auto flex items-center gap-2 ${variant === "panel" ? "max-w-[74rem]" : ""}`}>
          <h2 id={titleId} className="flex-1 text-lg font-extrabold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="flex size-11 items-center justify-center rounded-full hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      <div
        className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 ${
          // Desktop panel: let date and city dropdowns hang outside instead of scrolling.
          variant === "panel" ? "md:overflow-visible" : ""
        }`}
      >
        {children}
      </div>
      {footer && (
        <div className="shrink-0 border-t border-line bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          {footer}
        </div>
      )}
    </dialog>
  );
}
