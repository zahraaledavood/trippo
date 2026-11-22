import { Bed, Castle, ExternalLink, Home, Info, Users } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { moneyFormatter } from "@/features/estimate/components/format";
import { VillaBadge } from "@/features/estimate/components/villa-badge";
import type { PricedQuote, TripQuery } from "@/features/estimate/types";

export async function VillaQuoteCard({
  priced,
  query,
}: {
  priced: PricedQuote;
  query: TripQuery;
}) {
  const [t, te, locale] = await Promise.all([
    getTranslations("estimate"),
    getTranslations("estimate.villa"),
    getLocale(),
  ]);
  const money = moneyFormatter(locale);
  const { quote, total, units } = priced;
  const unit = { min: quote.unitPriceToman, max: quote.unitPriceMaxToman ?? quote.unitPriceToman };

  const capacity = quote.unitCapacity ?? 4;
  const unitsCount = query.nights > 0 ? Math.ceil(units / query.nights) : 1;
  const needsMultipleUnits = unitsCount > 1;

  // Extract bedroom detail if present
  const bedroomDetail = quote.details.find((d) => d.includes("خواب") || d.includes("bed"));
  const nonBedroomDetails = quote.details.filter(
    (d) => !d.includes("خواب") && !d.includes("bed") && !d.includes("ظرفیت"),
  );

  const cta = t("quote.book", { provider: quote.provider });

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:border-ink/20 hover:shadow-md sm:p-5">
      <div className="min-w-0">
        {/* Top bar: Provider Badge and Icon */}
        <div className="flex items-center justify-between gap-2 pb-2">
          <VillaBadge provider={quote.provider} />
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-ink/[0.04] text-ink/70">
            {quote.title.includes("کلبه") ? (
              <Home aria-hidden className="size-4" />
            ) : (
              <Castle aria-hidden className="size-4" />
            )}
          </div>
        </div>

        {/* Villa Title */}
        <h4 className="line-clamp-2 text-base font-extrabold text-ink group-hover:text-ink/90 sm:text-[17px]">
          {quote.title}
        </h4>

        {/* Specs and tags */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1 rounded-md bg-ink/[0.04] px-2 py-1 font-semibold text-ink/80">
            <Users aria-hidden className="size-3.5" />
            {te("capacity", { count: capacity })}
          </span>

          {bedroomDetail ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-ink/[0.04] px-2 py-1 font-semibold text-ink/80">
              <Bed aria-hidden className="size-3.5" />
              {bedroomDetail}
            </span>
          ) : null}

          {nonBedroomDetails.map((detail, idx) => (
            <span
              key={idx}
              className="inline-flex items-center rounded-md bg-ink/[0.03] px-2 py-1 font-medium"
            >
              {detail}
            </span>
          ))}
        </div>

        {/* Multiple units notice if large party */}
        {needsMultipleUnits && (
          <p className="mt-2.5 flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
            <Info aria-hidden className="size-3.5 shrink-0" />
            {te("unitsRequired", { count: unitsCount })}
          </p>
        )}
      </div>

      {/* Pricing and Action */}
      <div className="mt-4 border-t border-line/60 pt-3.5">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <div>
            <span className="block text-[11px] font-medium text-muted">
              {te("perNight")}
            </span>
            <span className="text-sm font-bold tabular-nums text-ink/80">
              {money.range(unit)}{" "}
              <span className="text-[11px] font-normal text-muted">{t("toman")}</span>
            </span>
          </div>

          <div className="text-end">
            <span className="block text-[11px] font-medium text-muted">
              {te("wholeStay", { nights: query.nights })}
            </span>
            <span className="text-lg font-black tabular-nums text-ink sm:text-xl">
              {money.range(total)}{" "}
              <span className="text-xs font-bold text-ink/80">{t("toman")}</span>
            </span>
          </div>
        </div>

        {quote.url ? (
          <a
            href={quote.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold text-white transition hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
          >
            <span>{cta}</span>
            <ExternalLink aria-hidden className="size-4 shrink-0" />
            <span className="sr-only">{t("quote.newTab")}</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}
