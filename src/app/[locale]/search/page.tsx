import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteHeader } from "@/components/site-header";
import { EstimateResults, EstimateSkeleton } from "@/features/estimate/components/estimate-results";
import { resolveTripQuery, searchKey, type RawSearchParams } from "@/features/estimate/search-params";
import { getCityById } from "@/features/search/utils/search-cities";
import { TripBar } from "@/features/trips/components/trip-bar";
import { tehranTodayIso } from "@/lib/date/jalaali";
import { isolate } from "@/lib/text/isolate";

type SearchPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
};

export default async function SearchPage({ params, searchParams }: SearchPageProps) {
  // Lets the header render in the static shell; only the results wait for the request.
  setRequestLocale((await params).locale);
  return (
    <div className="min-h-screen">
      <div className="bg-brand">
        <SiteHeader compact />
      </div>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[74rem] px-4 sm:px-6">
            <EstimateSkeleton />
          </div>
        }
      >
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchContent({ searchParams }: Pick<SearchPageProps, "searchParams">) {
  // The page depends on the request and on today's date. Say so explicitly.
  await connection();
  const [t, te, raw] = await Promise.all([
    getTranslations("search"),
    getTranslations("estimate"),
    searchParams,
  ]);

  const query = resolveTripQuery(raw, tehranTodayIso());
  const origin = query && getCityById(query.originId);
  const destination = query && getCityById(query.destinationId);

  if (!query || !origin || !destination || origin.id === destination.id) {
    return (
      <main className="mx-auto max-w-[74rem] px-4 py-10 sm:px-6">
        <p role="alert">{t("invalidRoute")}</p>
      </main>
    );
  }

  return (
    <>
      <TripBar origin={origin} destination={destination} query={query} />
      <main className="mx-auto max-w-[74rem] px-4 pb-32 sm:px-6 md:pb-16">
        {/* Keyed by the search, not by typed amounts, so editing an amount keeps the page. */}
        <Suspense key={searchKey(query)} fallback={<EstimateSkeleton />}>
          <EstimateResults
            query={query}
            routeLabel={isolate(
              te("tripBar.route", { origin: isolate(origin.name), destination: isolate(destination.name) }),
            )}
          />
        </Suspense>
      </main>
    </>
  );
}
