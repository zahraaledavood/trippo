import { ChevronDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { VillaQuoteCard } from "@/features/estimate/components/villa-quote-card";
import { VillaSummary } from "@/features/estimate/components/villa-summary";
import type { OptionEstimate, TripQuery } from "@/features/estimate/types";

const VISIBLE_VILLAS = 6;

export async function VillaPanel({
  estimate,
  query,
}: {
  estimate: OptionEstimate;
  query: TripQuery;
}) {
  const t = await getTranslations("estimate");
  const visible = estimate.quotes.slice(0, VISIBLE_VILLAS);
  const hidden = estimate.quotes.slice(VISIBLE_VILLAS);

  return (
    <div className="space-y-4">
      <VillaSummary estimate={estimate} query={query} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visible.map((priced) => (
          <VillaQuoteCard key={priced.quote.id} priced={priced} query={query} />
        ))}
      </div>

      {hidden.length > 0 && (
        <details className="group mt-4">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-bold text-info shadow-xs transition hover:bg-ink/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info [&::-webkit-details-marker]:hidden">
            <ChevronDown aria-hidden className="size-4 transition group-open:rotate-180" />
            <span className="group-open:hidden">
              {t("quote.showAll", {
                count: estimate.quotes.length,
                option: t("stay.villa"),
              })}
            </span>
            <span className="hidden group-open:inline">{t("quote.showFewer")}</span>
          </summary>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {hidden.map((priced) => (
              <VillaQuoteCard key={priced.quote.id} priced={priced} query={query} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
