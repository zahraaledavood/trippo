"use client";

import { Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type ChipItem<T extends string> = { value: T; label: string; Icon?: LucideIcon };

type ChipGroupProps<T extends string> = {
  legend: string;
  hint?: string;
  items: ChipItem<T>[];
  selected: readonly T[];
  onToggle: (value: T) => void;
  disabled?: boolean;
  /** Keep the legend for screen readers only, when a visible label sits beside the group. */
  hideLegend?: boolean;
};

/** Multi-select pills. Same pill shape as "popular routes", inverted (ink) when on. */
export function ChipGroup<T extends string>({
  legend,
  hint,
  items,
  selected,
  onToggle,
  disabled,
  hideLegend,
}: ChipGroupProps<T>) {
  return (
    <fieldset disabled={disabled} className="min-w-0 disabled:opacity-50">
      <legend className={hideLegend ? "sr-only" : "text-base font-extrabold text-ink"}>{legend}</legend>
      {hint && <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{hint}</p>}
      <div className={`flex flex-wrap gap-2 ${hideLegend && !hint ? "" : "mt-2.5"}`}>
        {items.map(({ value, label, Icon }) => {
          const isOn = selected.includes(value);
          return (
            <button
              key={value}
              type="button"
              aria-pressed={isOn}
              onClick={() => onToggle(value)}
              className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info focus-visible:ring-offset-1 ${
                isOn
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-[#F7F7F8] text-ink hover:bg-brand/20"
              }`}
            >
              {isOn ? (
                <Check aria-hidden size={16} strokeWidth={2.6} />
              ) : (
                Icon && <Icon aria-hidden size={16} />
              )}
              {label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
