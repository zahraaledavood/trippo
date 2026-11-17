import { Suspense } from "react";
import { connection } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";
import { BudgetBar, BudgetPanel } from "@/features/trips/components/budget-panel";
import { BusResults } from "@/features/trips/components/bus-results";
import { ResultsSkeleton } from "@/features/trips/components/results-skeleton";
import { TripBudgetProvider } from "@/features/trips/components/trip-budget-context";
import { TripSummaryBar } from "@/features/trips/components/trip-summary-bar";
import { getCityById } from "@/features/search/utils/search-cities";
import { addDays, formatJalali, isValidIsoDate, tehranTodayIso } from "@/lib/date/jalaali";

type SearchPageProps = {
  searchParams: Promise<{ from?: string; to?: string; date?: string }>;
};

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <SearchContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchContent({ searchParams }: SearchPageProps) {
  // The page depends on the request and on today's date. Say so explicitly.
  await connection();
  const [t, locale, params] = await Promise.all([
    getTranslations("search"),
    getLocale(),
    searchParams,
  ]);

  const origin = getCityById(Number(params.from));
  const destination = getCityById(Number(params.to));

  if (!origin || !destination || origin.id === destination.id) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <p role="alert">{t("invalidRoute")}</p>
      </main>
    );
  }

  const today = tehranTodayIso();
  const date =
    params.date && isValidIsoDate(params.date) && params.date >= today
      ? params.date
      : addDays(today, 1);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 lg:pb-12">
      <h1 className="mb-4 text-2xl font-bold text-ink">
        {t("resultsTitle", { origin: origin.name, destination: destination.name })}
      </h1>

      <TripSummaryBar
        originId={origin.id}
        destinationId={destination.id}
        originName={origin.name}
        destinationName={destination.name}
        date={date}
      />

      <TripBudgetProvider>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <section aria-labelledby="buses-title">
            <h2 id="buses-title" className="mb-1 text-lg font-bold text-ink">
              {t("busesTitle")}
            </h2>
            <Suspense fallback={<ResultsSkeleton />}>
              <BusResults origin={origin} destination={destination} date={date} />
            </Suspense>
          </section>

          <BudgetPanel
            routeLabel={`${origin.name} ← ${destination.name}`}
            dateLabel={formatJalali(date, locale)}
          />
        </div>
        <BudgetBar />
      </TripBudgetProvider>
    </main>
  );
}