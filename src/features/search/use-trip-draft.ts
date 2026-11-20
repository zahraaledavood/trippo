"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { DEFAULT_OPTIONS, toSearchQuery } from "@/features/estimate/search-params";
import {
  EXTRA_KINDS,
  STAY_TYPES,
  TRANSPORT_MODES,
  type ExtraKind,
  type StayType,
  type TransportMode,
  type TripQuery,
} from "@/features/estimate/types";
import type { City } from "@/features/types/city";
import { useRouter } from "@/i18n/navigation";
import { addDays } from "@/lib/date/jalaali";
import { useTehranToday } from "@/lib/date/use-tehran-today";

export type TripDraftInitial = Partial<Omit<TripQuery, "originId" | "destinationId">> & {
  origin?: City | null;
  destination?: City | null;
};

function toggleIn<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/**
 * The trip being edited, shared by the home search box and the "edit trip" sheet so both
 * validate and submit the same way.
 */
export function useTripDraft(initial: TripDraftInitial = {}) {
  const t = useTranslations();
  const router = useRouter();
  const today = useTehranToday();

  const [origin, setOrigin] = useState<City | null>(initial.origin ?? null);
  const [destination, setDestination] = useState<City | null>(initial.destination ?? null);
  const [pickedDate, setPickedDate] = useState<string | null>(initial.startDate ?? null);
  const [nights, setNights] = useState(initial.nights ?? DEFAULT_OPTIONS.nights);
  const [travelers, setTravelers] = useState(initial.travelers ?? DEFAULT_OPTIONS.travelers);
  const [roundTrip, setRoundTrip] = useState(initial.roundTrip ?? DEFAULT_OPTIONS.roundTrip);
  const [modes, setModes] = useState<TransportMode[]>(initial.modes ?? DEFAULT_OPTIONS.modes);
  const [stays, setStays] = useState<StayType[]>(initial.stays ?? DEFAULT_OPTIONS.stays);
  const [extras, setExtras] = useState<ExtraKind[]>(initial.extras ?? DEFAULT_OPTIONS.extras);
  const [error, setError] = useState<string | null>(null);

  // Until the user picks a date, the default is tomorrow. null only before hydration.
  const startDate = pickedDate ?? (today ? addDays(today, 1) : null);

  /** Validates and navigates. Returns true when the search was submitted. */
  function submit(): boolean {
    if (!origin || !destination) {
      setError(t("search.missingCities"));
      return false;
    }
    if (origin.id === destination.id) {
      setError(t("search.sameCity"));
      return false;
    }
    const effectiveStays = nights > 0 ? stays : [];
    if (modes.length + effectiveStays.length + extras.length === 0) {
      setError(t("estimate.form.nothingSelected"));
      return false;
    }
    if (!startDate) return false;

    setError(null);
    router.push({
      pathname: "/search",
      query: toSearchQuery({
        originId: origin.id,
        destinationId: destination.id,
        startDate,
        nights,
        travelers,
        roundTrip,
        modes: TRANSPORT_MODES.filter((m) => modes.includes(m)),
        stays: STAY_TYPES.filter((s) => stays.includes(s)),
        extras: EXTRA_KINDS.filter((e) => extras.includes(e)),
        own: initial.own ?? {},
      }),
    });
    return true;
  }

  return {
    today,
    origin,
    destination,
    startDate,
    nights,
    travelers,
    roundTrip,
    modes,
    stays,
    extras,
    error,
    setOrigin: (city: City | null) => {
      setOrigin(city);
      setError(null);
    },
    setDestination: (city: City | null) => {
      setDestination(city);
      setError(null);
    },
    swap: () => {
      setOrigin(destination);
      setDestination(origin);
      setError(null);
    },
    setDates: (start: string, nextNights: number) => {
      setPickedDate(start);
      setNights(nextNights);
    },
    setTravelers,
    setRoundTrip,
    toggleMode: (m: TransportMode) => setModes((l) => toggleIn(l, m)),
    toggleStay: (s: StayType) => setStays((l) => toggleIn(l, s)),
    toggleExtra: (e: ExtraKind) => setExtras((l) => toggleIn(l, e)),
    submit,
  };
}

export type TripDraft = ReturnType<typeof useTripDraft>;
