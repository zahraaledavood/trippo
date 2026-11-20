"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";

export type EstimateTab = { id: string; label: string; sub: string; muted: boolean };

type EstimateTabsProps = {
  tabs: EstimateTab[];
  panels: Record<string, ReactNode>;
  initial: string;
};

/** Cost categories as tabs. Panels are rendered on the server and passed in. */
export function EstimateTabs({ tabs, panels, initial }: EstimateTabsProps) {
  const t = useTranslations("estimate");
  const locale = useLocale();
  const baseId = useId();
  const [active, setActive] = useState(initial);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function focusTab(index: number) {
    const tab = tabs[(index + tabs.length) % tabs.length];
    setActive(tab.id);
    refs.current[tab.id]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = tabs.findIndex((tab) => tab.id === active);
    const forward = locale === "fa" ? "ArrowLeft" : "ArrowRight";
    const back = locale === "fa" ? "ArrowRight" : "ArrowLeft";
    const target =
      event.key === forward ? index + 1
      : event.key === back ? index - 1
      : event.key === "Home" ? 0
      : event.key === "End" ? tabs.length - 1
      : null;
    if (target === null) return;
    event.preventDefault();
    focusTab(target);
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={t("tabs.label")}
        onKeyDown={onKeyDown}
        className="-mx-4 flex gap-5 overflow-x-auto border-b border-line px-4 [scrollbar-width:none] sm:mx-0 sm:gap-6 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                refs.current[tab.id] = node;
              }}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              className={`-mb-px flex min-h-12 shrink-0 flex-col items-start justify-center border-b-[3px] pb-2.5 pt-2 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-info sm:flex-1 ${
                selected ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              <span className="text-[15px] font-extrabold sm:text-base">{tab.label}</span>
              <span className={`hidden text-[13px] tabular-nums sm:block ${tab.muted ? "" : "font-semibold"}`}>
                {tab.sub}
              </span>
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => (
        <section
          key={tab.id}
          id={`${baseId}-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          hidden={tab.id !== active}
          tabIndex={0}
          className="-mx-4 bg-white px-4 py-6 focus-visible:outline-none sm:mx-0 sm:rounded-b-[20px] sm:px-7"
        >
          {panels[tab.id]}
        </section>
      ))}
    </div>
  );
}
