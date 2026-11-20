"use client";

import { ArrowLeftRight, MapPin, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { StepperField } from "@/components/ui/stepper-field";
import { LIMITS } from "@/features/estimate/search-params";
import { CityAutocomplete } from "@/features/search/components/city-autocomplete";
import { DatePicker } from "@/features/search/components/date-picker";
import type { TripDraft } from "@/features/search/use-trip-draft";
import { addDays, daysBetween } from "@/lib/date/jalaali";

/** Origin and destination in one field, with the swap button on the seam. */
export function RouteField({ draft }: { draft: TripDraft }) {
  const t = useTranslations();
  return (
    <div className="relative grid rounded-2xl border border-ink/50 bg-white md:grid-cols-2">
      {/* Each half keeps clear of the swap button that sits on the seam. */}
      <div className="pe-14 md:pe-5">
        <CityAutocomplete
          variant="bare"
          label={t("home.origin")}
          placeholder={t("home.originPlaceholder")}
          icon={<MapPin aria-hidden className="shrink-0 text-muted" size={20} />}
          value={draft.origin}
          onChange={draft.setOrigin}
        />
      </div>
      <div aria-hidden className="mx-4 h-px bg-line md:hidden" />
      <div className="pe-14 md:border-s md:border-line md:pe-0 md:ps-5">
        <CityAutocomplete
          variant="bare"
          label={t("home.destination")}
          placeholder={t("home.destinationPlaceholder")}
          icon={<MapPin aria-hidden className="shrink-0 text-muted md:hidden" size={20} />}
          value={draft.destination}
          onChange={draft.setDestination}
        />
      </div>
      <button
        type="button"
        onClick={draft.swap}
        disabled={!draft.origin && !draft.destination}
        aria-label={t("search.swapCities")}
        className="absolute end-3 top-1/2 z-[1] flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink/30 bg-white text-ink transition hover:bg-brand/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info disabled:opacity-40 md:end-auto md:left-1/2 md:-translate-x-1/2"
      >
        <ArrowLeftRight aria-hidden size={18} className="rotate-90 md:rotate-0" />
      </button>
    </div>
  );
}

/** Departure and return in one field. Stay length is the gap between them. */
export function DateRangeField({ draft }: { draft: TripDraft }) {
  const t = useTranslations();
  const te = useTranslations("estimate");
  const start = draft.startDate;
  const end = start ? addDays(start, draft.nights) : null;

  return (
    <div className="grid grid-cols-2 rounded-2xl border border-ink/50 bg-white">
      <DatePicker
        variant="bare"
        short
        label={t("home.departureDate")}
        value={start}
        min={draft.today}
        onChange={(next) => draft.setDates(next, draft.nights)}
      />
      <div className="border-s border-line">
        <DatePicker
          variant="bare"
          short
          align="end"
          label={draft.roundTrip ? te("form.returnDate") : te("form.endDate")}
          labelSuffix={te("form.nightsValue", { count: draft.nights })}
          value={end}
          min={start ?? draft.today}
          onChange={(next) => {
            if (!start) return;
            const nights = Math.min(LIMITS.nights.max, Math.max(0, daysBetween(start, next)));
            draft.setDates(start, nights);
          }}
        />
      </div>
    </div>
  );
}

export function TravelersField({ draft }: { draft: TripDraft }) {
  const te = useTranslations("estimate");
  return (
    <StepperField
      label={te("form.travelers")}
      value={draft.travelers}
      min={LIMITS.travelers.min}
      max={LIMITS.travelers.max}
      onChange={draft.setTravelers}
      valueText={te("form.travelersValue", { count: draft.travelers })}
      decreaseLabel={te("form.decrease")}
      increaseLabel={te("form.increase")}
      icon={<Users aria-hidden className="shrink-0 text-muted" size={20} />}
    />
  );
}
