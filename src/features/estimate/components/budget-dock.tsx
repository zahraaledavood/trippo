"use client";

import { useId, useState } from "react";
import type { ReactNode } from "react";
import { ChevronUp } from "lucide-react";
import { useTranslations } from "next-intl";

type BudgetDockProps = {
  /** e.g. "Trip budget, without stay". */
  label: string;
  /** The range, already formatted, or a dash. */
  value: string;
  /** Receipt body shown when expanded. */
  children: ReactNode;
};

/** Phones: the receipt collapses into a bar at the bottom and opens upward. */
export function BudgetDock({ label, value, children }: BudgetDockProps) {
  const t = useTranslations("estimate");
  const [open, setOpen] = useState(false);
  const bodyId = useId();

  return (
    <div className="md:hidden">
      {open && (
        <button
          type="button"
          aria-label={t("dock.close")}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-20 bg-ink/40"
        />
      )}
      <section className="fixed inset-x-0 bottom-0 z-30 rounded-t-[20px] bg-white shadow-[0_-10px_30px_rgba(30,36,48,0.12)]">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-[4.5rem] w-full items-center gap-3 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-info"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs text-muted">{label}</span>
            <span className="block truncate text-lg font-extrabold tabular-nums">{value}</span>
          </span>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F7F7F8]">
            <ChevronUp aria-hidden className={`size-5 transition ${open ? "rotate-180" : ""}`} />
          </span>
          <span className="sr-only">{open ? t("dock.hide") : t("dock.show")}</span>
        </button>
        <div
          id={bodyId}
          hidden={!open}
          className="max-h-[65dvh] overflow-y-auto border-t border-dashed border-ink/30 px-4 pb-6 pt-4"
        >
          {children}
        </div>
      </section>
    </div>
  );
}
