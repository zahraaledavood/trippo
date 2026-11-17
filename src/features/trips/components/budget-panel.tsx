"use client";

import { Wallet, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTripBudget } from "@/features/trips/components/trip-budget-context";

type BudgetPanelProps = {
  routeLabel: string;
  dateLabel: string;
};

function useBudgetTotal() {
  const t = useTranslations("search");
  const locale = useLocale();
  const { selected } = useTripBudget();
  const money = new Intl.NumberFormat(locale);
  const total =
    selected?.priceToman != null
      ? `${money.format(selected.priceToman)} ${t("toman")}`
      : "—";
  return { total, money };
}

export function BudgetPanel({ routeLabel, dateLabel }: BudgetPanelProps) {
  const t = useTranslations("search");
  const { selected, clear } = useTripBudget();
  const { total, money } = useBudgetTotal();

  return (
    <aside
      id="trip-budget"
      aria-labelledby="budget-title"
      className="rounded-3xl border border-line bg-white p-5 shadow-sm lg:sticky lg:top-6 sm:p-6"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/20 text-ink">
          <Wallet aria-hidden className="size-5" />
        </span>
        <h2 id="budget-title" className="text-xl font-bold text-ink">
          {t("budgetTitle")}
        </h2>
      </div>
      <p className="mb-5 mt-1 text-sm text-muted">
        {routeLabel} · {dateLabel}
      </p>

      <h3 className="mb-2 text-sm font-semibold text-muted">{t("budgetTransport")}</h3>
      {selected ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-info bg-info/10 px-4 py-3">
          <div className="min-w-0">
            <p className="font-bold text-ink">{selected.provider}</p>
            {selected.priceToman !== null && (
              <p className="mt-0.5 text-sm text-ink">
                {money.format(selected.priceToman)} {t("toman")}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={clear}
            aria-label={t("budgetRemove")}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      ) : (
        <p className="rounded-2xl border-2 border-dashed border-line px-4 py-3 text-sm text-muted">
          {t("budgetPickTransport")}
        </p>
      )}

      <h3 className="mb-2 mt-5 text-sm font-semibold text-muted">{t("budgetLodging")}</h3>
      <p className="rounded-2xl border-2 border-dashed border-line px-4 py-3 text-sm text-muted">
        {t("budgetNoLodging")}
      </p>

      <div className="mt-6 flex items-baseline justify-between gap-3 border-t border-line pt-5">
        <span className="font-semibold text-ink">{t("budgetTotal")}</span>
        <span className="text-2xl font-bold text-ink">{total}</span>
      </div>
      <p className="mt-3 text-xs leading-6 text-muted">{t("budgetNote")}</p>
    </aside>
  );
}

/** Mobile only. Shows the total and jumps to the panel. */
export function BudgetBar() {
  const t = useTranslations("search");
  const { total } = useBudgetTotal();

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-line bg-white px-4 py-3 lg:hidden">
      <p className="text-sm text-muted">
        {t("budgetTotal")}: <span className="font-bold text-ink">{total}</span>
      </p>
      <a
        href="#trip-budget"
        className="rounded-xl bg-brand px-4 py-2 text-sm font-bold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        {t("budgetView")}
      </a>
    </div>
  );
}