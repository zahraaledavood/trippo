"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { ExploreCheapestModal } from "@/features/estimate/components/explore-cheapest-modal";
import type { TripEstimate } from "@/features/estimate/types";

type ExploreCheapestButtonProps = {
  estimate: TripEstimate;
  variant?: "full" | "compact";
  className?: string;
};

export function ExploreCheapestButton({
  estimate,
  variant = "full",
  className = "",
}: ExploreCheapestButtonProps) {
  const te = useTranslations("estimate.exploreCheapest");
  const [open, setOpen] = useState(false);

  // Check if any transport or stay quotes exist
  const hasOptions = estimate.groups.some(
    (g) => (g.group === "transport" || g.group === "stay") && g.options.some((o) => o.quotes.length > 0),
  );

  if (!hasOptions) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === "full"
            ? `flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-extrabold text-white shadow-xs transition hover:bg-ink/90 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info ${className}`
            : `inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-ink/20 bg-white px-3 text-xs font-bold text-ink shadow-2xs transition hover:bg-ink/[0.04] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info ${className}`
        }
      >
        <Sparkles aria-hidden className="size-4 shrink-0 text-amber-300" />
        <span>{variant === "full" ? te("button") : te("buttonShort")}</span>
      </button>

      <ExploreCheapestModal open={open} onClose={() => setOpen(false)} estimate={estimate} />
    </>
  );
}
