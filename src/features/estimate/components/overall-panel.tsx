import { getLocale, getTranslations } from "next-intl/server";
import { moneyFormatter } from "@/features/estimate/components/format";
import { missingWordKey } from "@/features/estimate/components/receipt";
import { daysFor } from "@/features/estimate/calc";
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
          <strong className="text-[17px]">{t("overall.total")}</strong>
          <span className="text-end text-lg font-black tabular-nums md:order-last">
            {estimate.total ? `${money.range(estimate.total)} ${t("toman")}` : t("receipt.noData")}
          </span>
          <span className="col-span-2 text-sm text-muted md:col-span-1">
            {estimate.total === null
              ? t("receipt.noTotal")
              : missing > 0
                ? t("overall.partial")
                : t("overall.complete")}
          </span>
        </li>
      </ul>

      {query.roundTrip && estimate.groups.some((g) => g.group === "transport" && g.range) && (
        <p className="mt-4 text-[13px] text-muted">{t("overall.returnNote")}</p>
      )}
    </div>
  );
}
