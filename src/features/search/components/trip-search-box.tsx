"use client";

import type { FormEvent } from "react";
import { useTranslations } from "next-intl";
import { DesktopPickers, MobilePicker } from "@/features/search/components/preference-picker";
import { DateRangeField, RouteField, TravelersField } from "@/features/search/components/trip-fields";
import { useTripDraft } from "@/features/search/use-trip-draft";

/**
 * Home search. The first row holds only what every trip needs (route, dates, travelers);
 * what to include in the estimate is a quiet second row, or one sheet on phones.
 */
export function TripSearchBox() {
  const te = useTranslations("estimate");
  const draft = useTripDraft();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    draft.submit();
  }

  return (
    <form role="search" onSubmit={handleSubmit} noValidate>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.5fr)_minmax(0,1fr)_auto]">
        <div className="md:col-span-2 lg:col-span-1">
          <RouteField draft={draft} />
        </div>
        <DateRangeField draft={draft} />
        <TravelersField draft={draft} />
        <MobilePicker draft={draft} />
        <button
          type="submit"
          className="flex min-h-14 items-center justify-center rounded-2xl bg-brand px-9 text-lg font-extrabold text-ink transition hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info focus-visible:ring-offset-2 md:col-span-2 lg:col-span-1 lg:min-h-[68px]"
        >
          {te("form.submit")}
        </button>
      </div>

      <div className="mt-4 hidden border-t border-line pt-3 md:block">
        <DesktopPickers draft={draft} />
      </div>

      {draft.error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {draft.error}
        </p>
      )}
    </form>
  );
}
