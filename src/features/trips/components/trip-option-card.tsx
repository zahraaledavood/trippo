"use client";

import { Bus, Car, Check, Plane, TrainFront } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTripBudget } from "@/features/trips/components/trip-budget-context";
import type { PriceBasis, TransportMode, TripOption } from "@/features/trips/types";
import { formatClock, getDurationMinutes } from "@/features/trips/utils/trip-time";

const MODE_ICONS = {
  bus: Bus,
  taxi: Car,
  train: TrainFront,
  flight: Plane,
} satisfies Record<TransportMode, unknown>;

const BASIS_KEYS = {
  "per-seat": "basisPerSeat",
  "per-adult": "basisPerAdult",
  "per-vehicle": "basisPerVehicle",
} satisfies Record<PriceBasis, string>;

export function TripOptionCard({ option }: { option: TripOption }) {
  const t = useTranslations("search");
  const locale = useLocale();
  const { selected, toggle } = useTripBudget();
  const isSelected = selected?.id === option.id;
  const Icon = MODE_ICONS[option.mode];
  const minutes = getDurationMinutes(option.departureAt, option.arrivalAt);
  const hours = minutes === null ? 0 : Math.floor(minutes / 60);
  const rest = minutes === null ? 0 : Math.round(minutes % 60);
  const money = new Intl.NumberFormat(locale);

  return (
    <li>
      <article
        className={`flex flex-wrap items-center gap-x-5 gap-y-4 rounded-2xl border bg-white p-4 sm:p-5 ${
          isSelected ? "border-info ring-1 ring-info" : "border-line"
        }`}
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-info/10 text-info">
          <Icon aria-hidden className="size-6" />
        </div>

        <div className="min-w-0 flex-1 basis-56">
          <h3 className="text-base font-bold text-ink">{option.provider}</h3>
          <p className="mt-2 flex items-center gap-3 text-base font-semibold text-ink">
            <time dateTime={option.departureAt}>
              {formatClock(option.departureAt, locale)}
            </time>
            <span aria-hidden className="h-0.5 w-10 rounded bg-line" />
            {option.arrivalAt && (
              <time dateTime={option.arrivalAt}>
                {formatClock(option.arrivalAt, locale)}
              </time>
            )}
          </p>
          {minutes !== null && (
            <p className="mt-1 text-sm text-muted">
              {hours > 0 && rest > 0
                ? t("durationBoth", { hours, minutes: rest })
                : hours > 0
                  ? t("durationHours", { count: hours })
                  : t("durationMinutes", { count: rest })}
            </p>
          )}
          {option.tags.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {option.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-ink/5 px-2.5 py-0.5 text-xs text-ink/80">
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-52 sm:items-end">
          <p className="text-xs text-muted">{t(BASIS_KEYS[option.priceBasis])}</p>
          {option.priceToman === null ? (
            <p className="text-base text-muted">{t("priceUnknown")}</p>
          ) : (
            <p className="text-xl font-bold text-ink">
              {money.format(option.priceToman)}{" "}
              <span className="text-sm font-medium">{t("toman")}</span>
            </p>
          )}
          {option.seatsLeft !== null && (
            <p className="text-xs text-muted">{t("seatsLeft", { count: option.seatsLeft })}</p>
          )}
          <button
            type="button"
            aria-pressed={isSelected}
            disabled={option.priceToman === null}
            onClick={() => toggle(option)}
            className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
              isSelected ? "bg-info text-white" : "bg-brand text-ink"
            }`}
          >
            {isSelected && <Check aria-hidden className="size-4" />}
            {isSelected ? t("inBudget") : t("addToBudget")}
          </button>
        </div>
      </article>
    </li>
  );
}