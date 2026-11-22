import { getLocale, getTranslations } from "next-intl/server";
import { daysFor } from "@/features/estimate/calc";
import { ExploreCheapestButton } from "@/features/estimate/components/explore-cheapest-button";
import { moneyFormatter } from "@/features/estimate/components/format";
import { missingWordKey } from "@/features/estimate/components/receipt";
import type { TripEstimate } from "@/features/estimate/types";

const LEDGER_ROW =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t border-line py-4 md:grid-cols-[11rem_minmax(0,1fr)_15rem]";

/** How the total is built: one ledger row per category, with the rule behind it. */
export async function OverallPanel({ estimate }: { estimate: TripEstimate }) {
  const [t, locale] = await Promise.all([getTranslations("estimate"), getLocale()]);
  const money = moneyFormatter(locale);
  const { query } = estimate;
  const params = {
    travelers: query.travelers,
    round: query.roundTrip ? "yes" : "no",
    nights: query.nights,
    days: daysFor(query),
  };
  const missing = estimate.groups.filter((g) => g.range === null).length;

  return (
    <div>
      <h2 className="text-lg font-extrabold">{t("overall.title")}</h2>
      <p className="mb-4 mt-1 text-sm text-muted">{t("overall.intro")}</p>

      <ul>
        {estimate.groups.map((group) => (
          <li key={group.group} className={LEDGER_ROW}>
            <strong className="text-base">{t(`group.${group.group}`)}</strong>
            <span
              className={`text-end tabular-nums md:order-last ${group.range ? "font-extrabold" : "text-muted"}`}
            >
              {group.range ? `${money.range(group.range)} ${t("toman")}` : t(missingWordKey(group))}
            </span>
            <span className="col-span-2 text-sm text-muted md:col-span-1">
              {group.range
                ? t(`how.${group.group}`, params)
                : t(`how.missing.${group.group}`)}
              {group.range && group.completeness === "partial" && ` ${t("how.partial")}`}
            </span>
          </li>
        ))}
        <li className={`${LEDGER_ROW} border-t-2 border-ink`}>
          <div className="flex flex-col gap-1">
            <strong className="text-[17px]">{t("overall.total")}</strong>
          </div>
          <span className="text-end text-lg font-black tabular-nums md:order-last">
            {estimate.total ? `${money.range(estimate.total)} ${t("toman")}` : t("receipt.noData")}
          </span>
          <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 md:col-span-1">
            <span className="text-sm text-muted">
              {estimate.total === null
                ? t("receipt.noTotal")
                : missing > 0
                  ? t("overall.partial")
                  : t("overall.complete")}
            </span>
            {estimate.total && <ExploreCheapestButton estimate={estimate} variant="compact" />}
          </div>
        </li>
      </ul>

      {query.roundTrip && estimate.groups.some((g) => g.group === "transport" && g.range) && (
        <p className="mt-4 text-[13px] text-muted">{t("overall.returnNote")}</p>
      )}
    </div>
  );
}
