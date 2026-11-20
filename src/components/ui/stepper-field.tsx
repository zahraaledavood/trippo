"use client";

import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { useId } from "react";

type StepperFieldProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Visible text for the value, e.g. "2 travelers". */
  valueText: string;
  decreaseLabel: string;
  increaseLabel: string;
  icon?: ReactNode;
};

/** Number field in the same 68px box as the city and date fields. */
export function StepperField({
  label,
  value,
  min,
  max,
  onChange,
  valueText,
  decreaseLabel,
  increaseLabel,
  icon,
}: StepperFieldProps) {
  const labelId = useId();
  const button =
    "flex size-9 shrink-0 items-center justify-center rounded-full border border-ink/30 text-ink transition hover:bg-brand/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="flex min-h-[68px] items-center gap-3 rounded-2xl border border-ink/50 bg-white px-4"
    >
      {icon}
      <div className="min-w-0 flex-1">
        <span id={labelId} className="block text-xs text-muted">
          {label}
        </span>
        <output aria-live="polite" className="block truncate text-[17px] font-bold">
          {valueText}
        </output>
      </div>
      <button
        type="button"
        className={button}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`${decreaseLabel}: ${label}`}
      >
        <Minus aria-hidden size={16} />
      </button>
      <button
        type="button"
        className={button}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`${increaseLabel}: ${label}`}
      >
        <Plus aria-hidden size={16} />
      </button>
    </div>
  );
}
