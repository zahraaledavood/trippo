import { getLocale, getTranslations } from "next-intl/server";
import { ExploreCheapestButton } from "@/features/estimate/components/explore-cheapest-button";
import { formatFetchTime, moneyFormatter } from "@/features/estimate/components/format";
import type { GroupEstimate, TripEstimate } from "@/features/estimate/types";

/** Short word for a group that adds nothing to the total. */
export function missingWordKey(group: GroupEstimate) {
  return group.group === "extras" ? "receipt.notEntered" : "receipt.noData";
}

function Leader({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className={strong ? "text-sm" : "text-sm font-bold"}>{label}</span>
      <span aria-hidden className="leader-dots" />
      <span
        className={`tabular-nums ${strong ? "text-2xl font-black" : "text-sm"} ${muted ? "text-muted" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

/**
 * The trip budget as a receipt: min and max first, then one line per category.
 * The same body is used in the desktop sidebar, the tablet strip and the phone dock.
 */
export async function ReceiptBody({ estimate, showTotals = true }: { estimate: TripEstimate; showTotals?: boolean }) {
  const [t, locale] = await Promise.all([getTranslations("estimate"), getLocale()]);
  const money = moneyFormatter(locale);
  const { total } = estimate;
  const missing = estimate.groups.filter((g) => g.range === null);
  const list = new Intl.ListFormat(locale, { type: "conjunction" });

  return (
    <div>
      {showTotals &&
        (total ? (
          <div className="space-y-2">
            <Leader strong label={t("receipt.min")} value={money.one(total.min)} />
            <Leader strong label={t("receipt.max")} value={money.one(total.max)} />
            <p className="text-end text-xs text-muted">{t("toman")}</p>
            <div className="pt-2">
              <ExploreCheapestButton estimate={estimate} />
            </div>
          </div>
        ) : (
          <p className="text-sm leading-7 text-muted">{t("receipt.noTotal")}</p>
        ))}

      <div className={`space-y-2.5 ${showTotals ? "mt-4 border-t border-dashed border-ink/30 pt-4" : ""}`}>
        {estimate.groups.map((group) => (
          <Leader
            key={group.group}
            label={t(`group.${group.group}`)}
            value={group.range ? money.range(group.range) : t(missingWordKey(group))}
            muted={!group.range}
          />
        ))}
      </div>

      {total && missing.length > 0 && (
        <p className="mt-4 rounded-xl bg-brand/20 px-3 py-2.5 text-[13px] leading-6">
          {t("receipt.partial", { groups: list.format(missing.map((g) => t(`group.${g.group}`))) })}
        </p>
      )}

      <p className="mt-4 text-xs leading-6 text-muted">{t("receipt.note")}</p>
      <p className="text-xs text-muted">
        {t("receipt.calculatedAt", { time: formatFetchTime(estimate.generatedAt, locale) })}
      </p>
    </div>
  );
}

/** Desktop sidebar. */
export async function ReceiptAside({ estimate, routeLabel }: { estimate: TripEstimate; routeLabel: string }) {
  const t = await getTranslations("estimate");
  return (
    <aside aria-labelledby="receipt-title" className="receipt sticky top-6 hidden px-6 pb-6 pt-7 lg:block">
      <h2 id="receipt-title" className="text-lg font-extrabold">
        {t("receipt.title")}
      </h2>
      <p className="mb-5 mt-1 text-[13px] text-muted">
        {t("receipt.subtitle", {
          route: routeLabel,
          travelers: estimate.query.travelers,
          nights: estimate.query.nights,
        })}
      </p>
      <ReceiptBody estimate={estimate} />
    </aside>
  );
}
