"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FocusEvent, KeyboardEvent } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  addDays,
  daysInJalaliMonth,
  formatJalali,
  isoToJalali,
  jalaliToIso,
  jalaliWeekday,
} from "@/lib/date/jalaali";

type DatePickerProps = {
  label: string;
  /** ISO date, YYYY-MM-DD. */
  value: string | null;
  /** Earliest ISO date the user can pick. */
  min?: string;
  onChange: (iso: string) => void;
  /** "bare": no border or icon, for use inside a combined field. */
  variant?: "boxed" | "bare";
  /** Shorter date text ("۳۰ آبان") for tight fields. */
  short?: boolean;
  /** Extra text after the label, e.g. "3 nights". */
  labelSuffix?: string;
  /** Which edge the calendar aligns to. */
  align?: "start" | "end";
};

const KNOWN_SATURDAY = "2026-11-14";
const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

function shiftMonth(iso: string, delta: number): string {
  const { year, month, day } = isoToJalali(iso);
  let nextYear = year;
  let nextMonth = month + delta;
  if (nextMonth > 12) {
    nextMonth = 1;
    nextYear += 1;
  } else if (nextMonth < 1) {
    nextMonth = 12;
    nextYear -= 1;
  }
  const nextDay = Math.min(day, daysInJalaliMonth(nextYear, nextMonth));
  return jalaliToIso({ year: nextYear, month: nextMonth, day: nextDay });
}

/** Everything the grid needs to draw the month that contains `iso`. */
function getMonthView(iso: string, min?: string) {
  const { year, month } = isoToJalali(iso);
  const firstIso = jalaliToIso({ year, month, day: 1 });
  return {
    year,
    month,
    firstIso,
    dayCount: daysInJalaliMonth(year, month),
    leadingBlanks: jalaliWeekday(firstIso),
    canGoPrev: !min || firstIso > min,
  };
}

export function DatePicker({
  label,
  value,
  min,
  onChange,
  variant = "boxed",
  short = false,
  labelSuffix,
  align = "start",
}: DatePickerProps) {
  const t = useTranslations("datePicker");
  const locale = useLocale();
  const isRtl = locale === "fa";
  const dialogId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIso, setFocusedIso] = useState<string | null>(null);
  // The day that should receive real focus. null = do not move focus.
  const [focusTarget, setFocusTarget] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !focusTarget) return;
    gridRef.current
      ?.querySelector<HTMLButtonElement>(`[data-iso="${focusTarget}"]`)
      ?.focus();
  }, [isOpen, focusTarget]);

  function open() {
    const anchor = value && (!min || value >= min) ? value : (min ?? value);
    if (!anchor) return;
    setFocusedIso(anchor);
    setFocusTarget(anchor);
    setIsOpen(true);
  }

  function close() {
    setIsOpen(false);
    setFocusTarget(null);
    triggerRef.current?.focus();
  }

  function select(iso: string) {
    onChange(iso);
    close();
  }

  /** Changes the active day. Real focus stays where it is (month buttons). */
  function moveTo(iso: string) {
    if (min && iso < min) return;
    setFocusedIso(iso);
  }

  /** Changes the active day and moves real focus to it (keyboard). */
  function moveFocusTo(iso: string) {
    if (min && iso < min) return;
    setFocusedIso(iso);
    setFocusTarget(iso);
  }

  function handleGridKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!focusedIso) return;
    // In RTL the grid runs right to left, so the arrows swap.
    const steps: Record<string, number> = {
      ArrowUp: -7,
      ArrowDown: 7,
      ArrowRight: isRtl ? -1 : 1,
      ArrowLeft: isRtl ? 1 : -1,
    };
    const step = steps[event.key];
    if (step !== undefined) {
      event.preventDefault();
      moveFocusTo(addDays(focusedIso, step));
    } else if (event.key === "PageDown" || event.key === "PageUp") {
      event.preventDefault();
      const next = shiftMonth(focusedIso, event.key === "PageDown" ? 1 : -1);
      moveFocusTo(min && next < min ? min : next);
    }
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!wrapperRef.current?.contains(event.relatedTarget)) {
      setIsOpen(false);
      setFocusTarget(null);
    }
  }

  const numberFormat = new Intl.NumberFormat(locale, { useGrouping: false });
  const view = isOpen && focusedIso ? getMonthView(focusedIso, min) : null;
  const monthTitle = view
    ? formatJalali(view.firstIso, locale, { month: "long", year: "numeric" })
    : "";

  return (
    <div ref={wrapperRef} className="relative" onBlur={handleBlur}>
      <button
        ref={triggerRef}
        type="button"
        disabled={!value && !min}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
        onClick={() => (isOpen ? close() : open())}
        className={
          variant === "boxed"
            ? "flex min-h-[68px] w-full items-center gap-3 rounded-2xl border border-ink/50 bg-white px-4 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info disabled:opacity-60"
            : "flex min-h-[66px] w-full items-center gap-3 rounded-2xl px-4 text-start hover:bg-ink/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-info disabled:opacity-60"
        }
      >
        {variant === "boxed" && <CalendarDays aria-hidden className="size-5 shrink-0 text-muted" />}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs text-muted">
            {label}
            {labelSuffix && `، ${labelSuffix}`}
          </span>
          <span className="block truncate text-[17px] font-bold text-ink">
            {value
              ? formatJalali(value, locale, short ? { day: "numeric", month: "long" } : undefined)
              : t("loading")}
          </span>
        </span>
      </button>

      {view && focusedIso && (
        <div
          id={dialogId}
          role="dialog"
          aria-label={t("dialogLabel")}
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              close();
            }
          }}
          className={`absolute top-full z-30 mt-1 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-white p-3 shadow-lg ${
            align === "start" ? "start-0" : "end-0"
          }`}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label={t("prevMonth")}
              disabled={!view.canGoPrev}
              onClick={() => {
                const next = shiftMonth(focusedIso, -1);
                moveTo(min && next < min ? min : next);
              }}
              className="rounded-lg p-2 hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:opacity-30"
            >
              <ChevronLeft aria-hidden className="size-5 rtl:-scale-x-100" />
            </button>
            <p aria-live="polite" className="font-semibold text-ink">
              {monthTitle}
            </p>
            <button
              type="button"
              aria-label={t("nextMonth")}
              onClick={() => moveTo(shiftMonth(focusedIso, 1))}
              className="rounded-lg p-2 hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <ChevronRight aria-hidden className="size-5 rtl:-scale-x-100" />
            </button>
          </div>

          <div aria-hidden className="grid grid-cols-7 text-center text-xs text-muted">
            {WEEKDAYS.map((index) => (
              <span key={index} className="py-1">
                {formatJalali(addDays(KNOWN_SATURDAY, index), locale, {
                  weekday: "narrow",
                })}
              </span>
            ))}
          </div>

          <div
            ref={gridRef}
            role="group"
            aria-label={monthTitle}
            onKeyDown={handleGridKeyDown}
            className="grid grid-cols-7 gap-1 text-center"
          >
            {Array.from({ length: view.leadingBlanks }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from({ length: view.dayCount }, (_, i) => {
              const day = i + 1;
              const iso = jalaliToIso({ year: view.year, month: view.month, day });
              const isDisabled = !!min && iso < min;
              const isSelected = iso === value;
              return (
                <button
                  key={iso}
                  type="button"
                  data-iso={iso}
                  disabled={isDisabled}
                  tabIndex={iso === focusedIso ? 0 : -1}
                  aria-pressed={isSelected}
                  aria-label={formatJalali(iso, locale, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                  onClick={() => select(iso)}
                  className={`aspect-square rounded-lg text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                    isSelected
                      ? "bg-ink font-bold text-white"
                      : "text-ink hover:bg-brand/20 disabled:text-muted/50 disabled:hover:bg-transparent"
                  }`}
                >
                  {numberFormat.format(day)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}