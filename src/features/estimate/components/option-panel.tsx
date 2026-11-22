import { AlertTriangle, ChevronDown, ExternalLink, Info } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { formatFetchTime, moneyFormatter } from "@/features/estimate/components/format";
import { VillaPanel } from "@/features/estimate/components/villa-panel";
import { OPTION_ICONS } from "@/features/estimate/option-icons";
import {
  optionGroup,
  optionKey,
  type GroupEstimate,
  type OptionEstimate,
  type OptionId,
  type PricedQuote,
  type TripQuery,
} from "@/features/estimate/types";
import { formatClock, getDurationMinutes } from "@/features/trips/utils/trip-time";

const VISIBLE_QUOTES = 3;

/**
 * One column template for every priced row on the results page, so operators, times,
 * prices and links line up across options and tabs. Phones get two columns instead.
 */
export const ROW_GRID =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.25fr)_11rem]";

export function optionMessageKey(option: OptionId): string {
  const group = optionGroup(option);
  const key = optionKey(option);
  return group === "transport" ? `mode.${key}` : group === "stay" ? `stay.${key}` : `extra.${key}`;
}

async function QuoteRow({ priced, isStay }: { priced: PricedQuote; isStay: boolean }) {
  const [t, locale] = await Promise.all([getTranslations("estimate"), getLocale()]);
  const money = moneyFormatter(locale);
  const { quote, total } = priced;
  const minutes = quote.departureAt ? getDurationMinutes(quote.departureAt, quote.arrivalAt) : null;
  const hours = minutes === null ? 0 : Math.floor(minutes / 60);
  const rest = minutes === null ? 0 : Math.round(minutes % 60);
  const unit = { min: quote.unitPriceToman, max: quote.unitPriceMaxToman ?? quote.unitPriceToman };
  const cta = t(isStay ? "quote.book" : "quote.buy", { provider: quote.provider });

  return (
    <li className={`${ROW_GRID} min-h-[4.5rem] border-t border-line py-3.5`}>
      <div className="min-w-0">
        <p className="truncate font-bold">{quote.title}</p>
        {quote.details.length > 0 && <p className="truncate text-[13px] text-muted">{quote.details.join("، ")}</p>}
      </div>

      <div className="text-end text-[15px] font-semibold md:text-start">
        {quote.departureAt ? (
          <>
            <span className="tabular-nums">
              <time dateTime={quote.departureAt}>{formatClock(quote.departureAt, locale)}</time>
              {quote.arrivalAt && (
                <>
                  {t("quote.to")}
                  <time dateTime={quote.arrivalAt}>{formatClock(quote.arrivalAt, locale)}</time>
                </>
              )}
            </span>
            {minutes !== null && (
              <span className="hidden text-[13px] font-normal text-muted md:block">
                {hours > 0 && rest > 0
                  ? t("quote.durationBoth", { hours, minutes: rest })
                  : hours > 0
                    ? t("quote.durationHours", { count: hours })
                    : t("quote.durationMinutes", { count: rest })}
              </span>
            )}
          </>
        ) : null}
      </div>

      <div>
        <p className="text-[17px] font-extrabold tabular-nums">
          {money.range(total)} <span className="text-[13px] font-semibold">{t("toman")}</span>
        </p>
        <p className="text-[13px] text-muted tabular-nums">
          {t(`basis.${quote.basis}`)} {money.range(unit)}
        </p>
      </div>

      {quote.url ? (
        <a
          href={quote.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 justify-self-end rounded-xl border border-ink/25 px-3.5 text-sm font-bold whitespace-nowrap transition hover:bg-ink/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info md:w-full"
        >
          {cta}
          <ExternalLink aria-hidden className="size-4 shrink-0" />
          <span className="sr-only">{t("quote.newTab")}</span>
        </a>
      ) : (
        <span />
      )}
    </li>
  );
}

async function OptionSection({
  estimate,
  query,
  showHeader,
}: {
  estimate: OptionEstimate;
  query: TripQuery;
  showHeader: boolean;
}) {
  const [t, locale] = await Promise.all([getTranslations("estimate"), getLocale()]);
  const money = moneyFormatter(locale);
  const Icon = OPTION_ICONS[estimate.option];
  const isStay = optionGroup(estimate.option) === "stay";
  const name = t(optionMessageKey(estimate.option));
  const first = estimate.quotes[0]?.quote;
  const visible = estimate.quotes.slice(0, VISIBLE_QUOTES);
  const hidden = estimate.quotes.slice(VISIBLE_QUOTES);
  const headingId = `option-${optionKey(estimate.option)}`;

  if (estimate.state !== "ok") {
    const StateIcon = estimate.state === "error" ? AlertTriangle : Info;
    return (
      <section aria-labelledby={headingId} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line py-4 first:border-t-0">
        <Icon aria-hidden className="size-5 shrink-0 text-muted" />
        <h3 id={headingId} className="text-[17px] font-extrabold">
          {name}
        </h3>
        <p
          role={estimate.state === "error" ? "alert" : undefined}
          className="flex basis-full items-start gap-1.5 text-sm text-muted sm:basis-auto"
        >
          <StateIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t(`state.${estimate.state}`, { option: name })}
        </p>
      </section>
    );
  }

  // Stays: villas have specialized card view
  if (estimate.option === "stay:villa") {
    return (
      <section aria-labelledby={headingId} className="border-t border-line pt-5 first:border-t-0 first:pt-0">
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1">
          <Icon aria-hidden className="size-5 shrink-0" />
          <h3 id={headingId} className="text-[17px] font-extrabold">
            {name}
          </h3>
          {first?.kind === "live" && (
            <p className="text-[13px] font-semibold text-info">{t("quote.liveFrom", { provider: first.provider })}</p>
          )}
          {first?.fetchedAt && (
            <p className="text-[13px] text-muted">
              {t("quote.updatedAt", { time: formatFetchTime(first.fetchedAt, locale) })}
            </p>
          )}
          {estimate.range && (
            <p className="ms-auto text-[15px] font-extrabold tabular-nums">
              {money.range(estimate.range)} {t("toman")}
            </p>
          )}
        </div>
        <VillaPanel estimate={estimate} query={query} />
      </section>
    );
  }

  return (
    <section aria-labelledby={headingId} className="border-t border-line pt-5 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Icon aria-hidden className="size-5 shrink-0" />
        <h3 id={headingId} className="text-[17px] font-extrabold">
          {name}
        </h3>
        {first?.kind === "live" && (
          <p className="text-[13px] font-semibold text-info">{t("quote.liveFrom", { provider: first.provider })}</p>
        )}
        {first?.fetchedAt && (
          <p className="text-[13px] text-muted">
            {t("quote.updatedAt", { time: formatFetchTime(first.fetchedAt, locale) })}
          </p>
        )}
        {estimate.range && (
          <p className="ms-auto text-[15px] font-extrabold tabular-nums">
            {money.range(estimate.range)} {t("toman")}
          </p>
        )}
      </div>

      {showHeader && (
        <div aria-hidden className={`${ROW_GRID} mt-4 hidden pb-2 text-xs text-muted md:grid`}>
          <span>{t(isStay ? "columns.stayName" : "columns.operator")}</span>
          <span>{t(isStay ? "columns.details" : "columns.times")}</span>
          <span>{t("columns.tripTotal")}</span>
          <span />
        </div>
      )}

      <ul className={showHeader ? "" : "mt-3"}>
        {visible.map((priced) => (
          <QuoteRow key={priced.quote.id} priced={priced} isStay={isStay} />
        ))}
      </ul>
      {hidden.length > 0 && (
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 border-t border-line text-sm font-bold text-info focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info [&::-webkit-details-marker]:hidden">
            <ChevronDown aria-hidden className="size-4 transition group-open:rotate-180" />
            <span className="group-open:hidden">{t("quote.showAll", { count: estimate.quotes.length, option: name })}</span>
            <span className="hidden group-open:inline">{t("quote.showFewer")}</span>
          </summary>
          <ul>
            {hidden.map((priced) => (
              <QuoteRow key={priced.quote.id} priced={priced} isStay={isStay} />
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

/** Transport or stay: one section per selected option, priced options first. */
export async function OptionPanel({ group, query }: { group: GroupEstimate; query: TripQuery }) {
  const t = await getTranslations("estimate");
  const ordered = [...group.options].sort((a, b) => Number(b.state === "ok") - Number(a.state === "ok"));
  return (
    <div>
      <p className="mb-5 text-sm text-muted">
        {t(`rule.${group.group}`, {
          travelers: query.travelers,
          round: query.roundTrip ? "yes" : "no",
          nights: query.nights,
        })}
      </p>
      <div className="space-y-5">
        {ordered.map((option, index) => (
          <OptionSection
            key={option.option}
            estimate={option}
            query={query}
            showHeader={index === 0 || option.state === "ok"}
          />
        ))}
      </div>
    </div>
  );
}
