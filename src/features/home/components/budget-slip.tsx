"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatedAmount } from "@/features/home/components/animated-amount";
import { formatClock } from "@/features/trips/utils/trip-time";

// Real sample: the cheapest bus seen in a live search. Labelled "sample" in the UI.
const SAMPLES = {
  shiraz: { provider: "پیک معتمد", from: "04:00", to: "16:00", priceToman: 943_000 },
  mashhad: { provider: "آریا سفر", from: "09:30", to: "21:30", priceToman: 940_000 },
} as const;

type SampleId = keyof typeof SAMPLES;
const SAMPLE_IDS = Object.keys(SAMPLES) as SampleId[];
const PRINT_DELAY_MS = 1100;

export function BudgetSlip() {
  const t = useTranslations("landing.slip");
  const locale = useLocale();
  const [active, setActive] = useState<SampleId>("shiraz");
  const [hasInteracted, setHasInteracted] = useState(false);

  const sample = SAMPLES[active];
  const money = new Intl.NumberFormat(locale);
  const clock = (time: string) => formatClock(`2000-01-01T${time}:00`, locale);

  return (
    <div className="relative w-full max-w-[408px] flex-[0_1_408px] px-3 pb-3 pt-5 [clip-path:inset(0_-80px_-120px_-80px)]">
      {/* Printer slot. The slip comes out from behind it. */}
      <span
        aria-hidden
        className="absolute inset-x-1 top-0 z-10 h-3.5 rounded-lg bg-ink shadow-[0_8px_14px_rgba(30,36,48,0.28)]"
      />

      <div className="slip relative rounded-[22px] bg-white shadow-[0_28px_56px_rgba(30,36,48,0.22)]">
        <div className="px-7 pb-5 pt-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className="text-[15px] font-bold text-muted">{t("title")}</span>
            <span className="-rotate-6 rounded-lg border-2 border-info px-3 py-0.5 text-sm font-extrabold text-info">
              {t("stamp")}
            </span>
          </div>

          <div role="group" aria-label={t("groupLabel")} className="mb-5 flex gap-2">
            {SAMPLE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === active}
                onClick={() => {
                  setActive(id);
                  setHasInteracted(true);
                }}
                className={`min-h-11 rounded-full border-[1.5px] px-5 text-[15px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info focus-visible:ring-offset-2 ${
                  id === active
                    ? "border-ink bg-ink text-white"
                    : "border-ink/40 bg-white text-ink"
                }`}
              >
                {t(`city.${id}`)}
              </button>
            ))}
          </div>

          <p className="mb-4 text-[28px] font-extrabold leading-snug text-ink">
            {t("city.tehran")} ← {t(`city.${active}`)}
          </p>

          <div className="flex items-start justify-between gap-4 border-t border-line py-3.5">
            <div className="min-w-0">
              <p className="font-bold text-ink">
                {t("transport", { provider: sample.provider })}
              </p>
              <p className="mt-0.5 text-sm text-muted">
                {t("timeRange", { from: clock(sample.from), to: clock(sample.to) })}
              </p>
            </div>
            <div className="shrink-0 text-end">
              <p className="text-lg font-extrabold text-ink">
                {money.format(sample.priceToman)}
              </p>
              <p className="text-[13px] text-muted">{t("perSeat")}</p>
            </div>
          </div>

          <p className="rounded-2xl border-[1.5px] border-dashed border-ink/40 px-4 py-3.5 text-sm text-muted">
            {t("lodging")}
          </p>
        </div>

        {/* Perforation. The notches use the hero colour. */}
        <div className="relative mx-5 h-0 border-t-2 border-dashed border-ink/20">
          <span aria-hidden className="absolute -left-[34px] -top-[15px] size-[30px] rounded-full bg-brand" />
          <span aria-hidden className="absolute -right-[34px] -top-[15px] size-[30px] rounded-full bg-brand" />
        </div>

        <div className="px-7 pb-6 pt-5">
          <p className="text-sm text-muted">{t("totalLabel")}</p>
          <p className="mt-0.5 flex items-baseline gap-2">
            <AnimatedAmount
              key={active}
              target={sample.priceToman}
              delayMs={hasInteracted ? 0 : PRINT_DELAY_MS}
              startFromZero={hasInteracted}
              className="text-5xl font-black leading-tight tabular-nums text-ink"
            />
            <span className="text-base font-semibold text-ink">{t("toman")}</span>
          </p>
          <p className="mt-1.5 text-[13px] leading-6 text-muted">{t("note")}</p>
        </div>
      </div>
    </div>
  );
}