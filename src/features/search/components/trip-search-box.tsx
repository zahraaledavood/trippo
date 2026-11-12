"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { CityAutocomplete } from "@/features/search/components/city-autocomplete";
import { POPULAR_ROUTES } from "@/features/search/data/popular-routes";
import type { City } from "@/features/types/city";
import { useRouter } from "@/i18n/navigation";

export function TripSearchBox() {
  const t = useTranslations();
  const router = useRouter();
  const [origin, setOrigin] = useState<City | null>(null);
  const [destination, setDestination] = useState<City | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!origin || !destination) {
      setError(t("search.missingCities"));
      return;
    }
    if (origin.id === destination.id) {
      setError(t("search.sameCity"));
      return;
    }

    setError(null);
    router.push({
      pathname: "/search",
      query: { from: origin.id, to: destination.id },
    });
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid gap-3 md:grid-cols-[1.1fr_1.1fr_1fr_0.8fr_auto]"
      >
        <CityAutocomplete
          label={t("home.origin")}
          placeholder={t("home.originPlaceholder")}
          icon={<MapPin className="shrink-0 text-muted" size={19} />}
          value={origin}
          onChange={setOrigin}
        />

        <CityAutocomplete
          label={t("home.destination")}
          placeholder={t("home.destinationPlaceholder")}
          icon={<MapPin className="shrink-0 text-muted" size={19} />}
          value={destination}
          onChange={setDestination}
        />

        <label className="flex items-center gap-3 rounded-xl border border-line p-3">
          <CalendarDays className="shrink-0 text-muted" size={19} />
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted">
              {t("home.departureDate")}
            </span>
            <input
              className="w-full bg-transparent text-sm outline-none"
              placeholder={t("home.selectDate")}
            />
          </span>
        </label>

        <label className="flex items-center gap-3 rounded-xl border border-line p-3">
          <Users className="shrink-0 text-muted" size={19} />
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted">
              {t("common.passengers")}
            </span>
            <input
              className="w-full bg-transparent text-sm outline-none"
              defaultValue={`۱ ${t("common.passenger")}`}
            />
          </span>
        </label>

        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-xl bg-brand px-7 py-3 text-sm font-bold text-ink transition hover:bg-brand-strong"
        >
          {t("common.search")}
          <Search size={17} />
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-muted">
          {t("home.popularRoutes")}:
        </span>

        {POPULAR_ROUTES.map(({ from, to }) => (
          <button
            key={`${from.id}-${to.id}`}
            type="button"
            onClick={() => {
              setOrigin(from);
              setDestination(to);
              setError(null);
            }}
            className="rounded-full bg-gray-50 px-3 py-2 text-ink transition hover:bg-amber-100"
          >
            {from.name} ← {to.name}
          </button>
        ))}
      </div>
    </>
  );
}