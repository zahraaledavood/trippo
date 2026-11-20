"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { moneyFormatter } from "@/features/estimate/components/format";
import { LIMITS, toSearchQuery } from "@/features/estimate/search-params";
import type { CostRange, ExtraKind, TripQuery } from "@/features/estimate/types";
import { useRouter } from "@/i18n/navigation";

type ExtrasEditorProps = {
  query: TripQuery;
  days: number;
  items: { kind: ExtraKind; total: CostRange | null }[];
};

/** "۵۰۰٬۰۰۰" or "500,000" → 500000. Empty or junk → null. */
function parseAmount(text: string): number | null {
  const ascii = text
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/\D/g, "");
  const n = Number(ascii);
  return ascii && Number.isInteger(n) && n >= LIMITS.own.min && n <= LIMITS.own.max ? n : null;
}

/**
 * There is no price source for daily costs, so the user can enter their own. The amounts
 * go into the URL and the server recomputes the estimate: no pricing logic lives here.
 */
export function ExtrasEditor({ query, days, items }: ExtrasEditorProps) {
  const t = useTranslations("estimate");
  const locale = useLocale();
  const money = moneyFormatter(locale);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [text, setText] = useState<Partial<Record<ExtraKind, string>>>(() =>
    Object.fromEntries(items.map(({ kind }) => [kind, query.own[kind] ? money.one(query.own[kind]!) : ""])),
  );
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function update(kind: ExtraKind, value: string) {
    const next = { ...text, [kind]: value };
    setText(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const own = Object.fromEntries(
        items.flatMap(({ kind: k }) => {
          const n = parseAmount(next[k] ?? "");
          return n ? [[k, n]] : [];
        }),
      );
      startTransition(() => {
        router.replace({ pathname: "/search", query: toSearchQuery({ ...query, own }) }, { scroll: false });
      });
    }, 700);
  }

  return (
    <div>
      <h2 className="text-lg font-extrabold">{t("extras.title")}</h2>
      <p className="mb-4 mt-1 text-sm text-muted">{t("extras.intro")}</p>

      <ul>
        {items.map(({ kind, total }) => {
          const id = `own-${kind}`;
          return (
            <li
              key={kind}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-t border-line py-4 md:grid-cols-[11rem_16rem_minmax(0,1fr)]"
            >
              <label htmlFor={id} className="font-bold">
                {t(`extra.${kind}`)}
              </label>
              <span className="text-end text-[15px] font-extrabold tabular-nums md:order-last">
                {total ? `${money.range(total)} ${t("toman")}` : <span className="font-normal text-muted">{t("receipt.notEntered")}</span>}
              </span>
              <div className="col-span-2 flex items-center gap-3 md:col-span-1">
                <span className="flex min-h-12 flex-1 items-center gap-2 rounded-xl border border-ink/35 px-3 focus-within:ring-2 focus-within:ring-info">
                  <input
                    id={id}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder={t("extras.placeholder")}
                    value={text[kind] ?? ""}
                    onChange={(event) => update(kind, event.target.value)}
                    className="w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-muted"
                  />
                  <span className="text-[13px] text-muted">{t("toman")}</span>
                </span>
                <span className="shrink-0 text-[13px] text-muted md:hidden">
                  {t("extras.multiplier", { travelers: query.travelers, days })}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 hidden text-[13px] text-muted md:block">
        {t("extras.multiplierNote", { travelers: query.travelers, days })}
      </p>
      <p role="status" className="mt-2 min-h-5 text-[13px] text-muted">
        {isPending ? t("extras.updating") : ""}
      </p>
    </div>
  );
}
