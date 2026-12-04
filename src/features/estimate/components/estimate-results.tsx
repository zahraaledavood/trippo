import { ChevronDown } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { BudgetDock } from "@/features/estimate/components/budget-dock";
import { EstimateTabs, type EstimateTab } from "@/features/estimate/components/estimate-tabs";
import { ExtrasEditor } from "@/features/estimate/components/extras-editor";
import { moneyFormatter } from "@/features/estimate/components/format";
import { OptionPanel } from "@/features/estimate/components/option-panel";
import { OverallPanel } from "@/features/estimate/components/overall-panel";
import { ReceiptAside, ReceiptBody } from "@/features/estimate/components/receipt";
import { daysFor } from "@/features/estimate/calc";
import { getEstimate } from "@/features/estimate/server/get-estimate";
import { optionKey, type ExtraKind, type TripEstimate, type TripQuery } from "@/features/estimate/types";

type EstimateResultsProps = {
  query: TripQuery;
  routeLabel: string;
};

export async function EstimateResults({ query, routeLabel }: EstimateResultsProps) {
  const [t, locale] = await Promise.all([getTranslations("estimate"), getLocale()]);
  const money = moneyFormatter(locale);

  let estimate: TripEstimate;
  try {
    estimate = await getEstimate(query);
  } catch (error) {
    console.warn("[estimate-results]", error instanceof Error ? error.message : error);
    return (
      <p role="alert" className="mt-6 rounded-2xl bg-white p-5 text-muted">
        {t("loadError")}
      </p>
    );
  }

  if (estimate.groups.length === 0) {
    return <p className="mt-6 rounded-2xl bg-white p-5 text-muted">{t("nothingSelected")}</p>;
  }

  const missing = estimate.groups.filter((g) => g.range === null);
  const totalText = estimate.total ? `${money.range(estimate.total)} ${t("toman")}` : "—";
  const budgetLabel =
    missing.length > 0 && estimate.total
      ? t("receipt.titleWithout", {
          groups: new Intl.ListFormat(locale, { type: "conjunction" }).format(
            missing.map((g) => t(`group.${g.group}`)),
          ),
        })
      : t("receipt.title");

  const tabs: EstimateTab[] = [
    {
      id: "overall",
      label: t("tabs.overall"),
      sub: estimate.total
        ? missing.length > 0
          ? t("tabs.partialRange", { range: money.compactRange(estimate.total) })
          : money.compactRange(estimate.total)
        : t("receipt.noData"),
      muted: !estimate.total,
    },
    ...estimate.groups.map((group) => ({
      id: group.group,
      label: t(`group.${group.group}`),
      sub: group.range
        ? money.compactRange(group.range)
        : group.group === "extras"
          ? t("tabs.enterYourOwn")
          : t("tabs.noSource"),
      muted: !group.range,
    })),
  ];

  const panels = {
    overall: <OverallPanel estimate={estimate} />,
    ...Object.fromEntries(
      estimate.groups.map((group) => [
        group.group,
        group.group === "extras" ? (
          <ExtrasEditor
            query={query}
            days={daysFor(query)}
            items={group.options.map((o) => ({ kind: optionKey(o.option) as ExtraKind, total: o.range }))}
          />
        ) : (
          <OptionPanel group={group} query={query} />
        ),
      ]),
    ),
  };

  const firstPriced = estimate.groups.find((g) => g.group !== "extras" && g.range)?.group;

  return (
    <>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
        <div className="min-w-0">
          {/* Tablet: the receipt as a strip above the tabs. */}
          <details className="receipt group mb-8 hidden px-6 py-4 md:block lg:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-muted">{budgetLabel}</span>
                <span className="block text-2xl font-extrabold tabular-nums">{totalText}</span>
              </span>
              <span className="flex min-h-11 items-center gap-1.5 text-sm font-bold text-info">
                {t("receipt.details")}
                <ChevronDown aria-hidden className="size-4 transition group-open:rotate-180" />
              </span>
            </summary>
            <div className="mt-4 border-t border-dashed border-ink/30 pt-4">
              <ReceiptBody estimate={estimate} showTotals={false} />
            </div>
          </details>

          <EstimateTabs tabs={tabs} panels={panels} initial={firstPriced ?? "overall"} />
        </div>

        <ReceiptAside estimate={estimate} routeLabel={routeLabel} />
      </div>

      <BudgetDock label={budgetLabel} value={totalText}>
        <ReceiptBody estimate={estimate} />
      </BudgetDock>
    </>
  );
}

export function EstimateSkeleton() {
  return (
    <div aria-hidden className="mt-6 grid animate-pulse items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
      <div>
        <div className="flex gap-6 border-b border-line pb-3">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-10 flex-1 rounded-lg bg-ink/[0.07]" />
          ))}
        </div>
        <div className="space-y-4 bg-white p-6 sm:rounded-b-[20px]">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-14 rounded-lg bg-ink/[0.06]" />
          ))}
        </div>
      </div>
      <div className="hidden h-96 bg-white lg:block" />
    </div>
  );
}
