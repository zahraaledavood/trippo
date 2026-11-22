import { Castle, CheckCircle2, Sparkles } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { moneyFormatter } from "@/features/estimate/components/format";
import { VillaBadge } from "@/features/estimate/components/villa-badge";
import type { OptionEstimate, TripQuery } from "@/features/estimate/types";

export async function VillaSummary({
  estimate,
  query,
}: {
  estimate: OptionEstimate;
  query: TripQuery;
}) {
  const [t, te, locale] = await Promise.all([
    getTranslations("estimate"),
    getTranslations("estimate.villa"),
    getLocale(),
  ]);
  const money = moneyFormatter(locale);

  const providers = Array.from(new Set(estimate.quotes.map((q) => q.quote.provider)));
  const cheapest = estimate.quotes[0];
  const count = estimate.quotes.length;

  if (count === 0) return null;

  return (
    <div className="mb-5 rounded-2xl border border-line/80 bg-[#FAFAFA] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-ink text-white">
            <Castle aria-hidden className="size-5" />
          </div>
          <div>
            <h4 className="text-sm font-black text-ink sm:text-base">
              {te("found", { count })}
            </h4>
            <p className="text-xs text-muted">
              {t("rule.stay", { travelers: query.travelers, nights: query.nights })}
            </p>
          </div>
        </div>

        {cheapest && (
          <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-bold text-emerald-900">
            <Sparkles aria-hidden className="size-3.5 shrink-0 text-emerald-600" />
            <span>
              {te("cheapest")}: {money.range(cheapest.total)} {t("toman")}
            </span>
          </div>
        )}
      </div>

      {providers.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-line/60 pt-3 text-xs text-muted">
          <span className="flex items-center gap-1 font-medium">
            <CheckCircle2 aria-hidden className="size-3.5 text-emerald-600" />
            {te("allProviders")}:
          </span>
          {providers.map((p) => (
            <VillaBadge key={p} provider={p} />
          ))}
        </div>
      )}
    </div>
  );
}
