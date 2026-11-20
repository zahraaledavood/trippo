"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ChipGroup } from "@/components/ui/chip-group";
import { Sheet } from "@/components/ui/sheet";
import { EXTRA_ICONS, GROUP_ICONS, MODE_ICONS, STAY_ICONS } from "@/features/estimate/option-icons";
import { OPTION_SOURCES } from "@/features/estimate/sources";
import {
  EXTRA_KINDS,
  STAY_TYPES,
  TRANSPORT_MODES,
  type GroupId,
  type OptionId,
} from "@/features/estimate/types";
import type { TripDraft } from "@/features/search/use-trip-draft";

type Item = { id: string; option: OptionId; label: string; Icon: LucideIcon; on: boolean; toggle: () => void };

export function useGroups(draft: TripDraft) {
  const te = useTranslations("estimate");
  const groups: { id: GroupId; title: string; items: Item[]; disabledNote?: string }[] = [
    {
      id: "transport",
      title: te("group.transport"),
      items: TRANSPORT_MODES.map((m) => ({
        id: m,
        option: `transport:${m}` as const,
        label: te(`mode.${m}`),
        Icon: MODE_ICONS[m],
        on: draft.modes.includes(m),
        toggle: () => draft.toggleMode(m),
      })),
    },
    {
      id: "stay",
      title: te("group.stay"),
      disabledNote: draft.nights === 0 ? te("form.stayDayTrip") : undefined,
      items: STAY_TYPES.map((s) => ({
        id: s,
        option: `stay:${s}` as const,
        label: te(`stay.${s}`),
        Icon: STAY_ICONS[s],
        on: draft.stays.includes(s),
        toggle: () => draft.toggleStay(s),
      })),
    },
    {
      id: "extras",
      title: te("group.extras"),
      items: EXTRA_KINDS.map((e) => ({
        id: e,
        option: `extra:${e}` as const,
        label: te(`extra.${e}`),
        Icon: EXTRA_ICONS[e],
        on: draft.extras.includes(e),
        toggle: () => draft.toggleExtra(e),
      })),
    },
  ];
  return groups;
}

export function useSourceNote() {
  const te = useTranslations("estimate");
  return (option: OptionId) => {
    const source = OPTION_SOURCES[option];
    if (!source) return { text: te("source.none"), live: false };
    return source.kind === "live"
      ? { text: te("source.live", { provider: source.provider ?? "" }), live: true }
      : { text: te("source.user"), live: false };
  };
}

function summaryOf(items: Item[], none: string) {
  const on = items.filter((i) => i.on).map((i) => i.label);
  return on.length > 0 ? on.join("، ") : none;
}

export function RoundTripToggle({ draft }: { draft: TripDraft }) {
  const te = useTranslations("estimate");
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm hover:bg-ink/[0.03]">
      <input
        type="checkbox"
        checked={draft.roundTrip}
        onChange={(event) => draft.setRoundTrip(event.target.checked)}
        className="size-[18px] accent-ink"
      />
      <span className="font-semibold">{te("form.includeReturn")}</span>
    </label>
  );
}

/** Tablet and desktop: one quiet row of dropdowns under the main fields. */
export function DesktopPickers({ draft }: { draft: TripDraft }) {
  const te = useTranslations("estimate");
  const locale = useLocale();
  const groups = useGroups(draft);
  const noteOf = useSourceNote();

  return (
    <div className="hidden flex-wrap items-center gap-1 md:flex">
      {groups.map((group) => {
        const GroupIcon = GROUP_ICONS[group.id];
        const disabled = !!group.disabledNote;
        return (
          <Popover.Root key={group.id}>
            <Popover.Trigger
              disabled={disabled}
              className="flex min-h-11 max-w-full items-center gap-2 rounded-xl px-3 text-[15px] transition hover:bg-ink/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:bg-ink/[0.05]"
            >
              <GroupIcon aria-hidden className="size-[18px] shrink-0" />
              <span className="text-muted">{group.title}:</span>
              <span className="truncate font-bold">
                {disabled ? group.disabledNote : summaryOf(group.items, te("form.noneSelected"))}
              </span>
              <ChevronDown aria-hidden className="size-4 shrink-0 text-muted" />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                dir={locale === "fa" ? "rtl" : "ltr"}
                align={locale === "fa" ? "end" : "start"}
                sideOffset={8}
                collisionPadding={16}
                className="z-40 w-[22rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-white p-2 font-sans text-ink shadow-[0_18px_48px_rgba(30,36,48,0.18)] focus-visible:outline-none"
              >
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const note = noteOf(item.option);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-pressed={item.on}
                          onClick={item.toggle}
                          className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-start hover:bg-ink/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
                        >
                          <span
                            className={`flex size-[22px] shrink-0 items-center justify-center rounded-md border-[1.5px] ${
                              item.on ? "border-ink bg-ink text-white" : "border-ink/50"
                            }`}
                          >
                            {item.on && <Check aria-hidden className="size-3.5" strokeWidth={3} />}
                          </span>
                          <span className="flex-1 font-semibold">{item.label}</span>
                          <span className={`text-xs ${note.live ? "font-semibold text-info" : "text-muted"}`}>
                            {note.text}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {group.id === "transport" && (
                  <div className="mt-1 border-t border-line pt-1">
                    <RoundTripToggle draft={draft} />
                  </div>
                )}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        );
      })}
    </div>
  );
}

/** Phones: one row that opens a sheet with all three groups. */
export function MobilePicker({ draft }: { draft: TripDraft }) {
  const t = useTranslations();
  const te = useTranslations("estimate");
  const [open, setOpen] = useState(false);
  const groups = useGroups(draft);
  const noteOf = useSourceNote();
  const summary = groups
    .filter((g) => !g.disabledNote)
    .flatMap((g) => g.items.filter((i) => i.on).map((i) => i.label));

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-[#F7F7F8] px-4 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
      >
        <SlidersHorizontal aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted">{te("form.whatToCount")}</span>
          <span className="block truncate text-[15px] font-bold">
            {summary.length > 0 ? summary.join("، ") : te("form.noneSelected")}
          </span>
        </span>
        <ChevronDown aria-hidden className="size-5 shrink-0 text-muted" />
      </button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={te("form.whatToCount")}
        closeLabel={t("common.close")}
        footer={
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="min-h-[52px] w-full rounded-2xl bg-ink text-base font-extrabold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info focus-visible:ring-offset-2"
          >
            {te("form.confirm")}
          </button>
        }
      >
        <div className="space-y-6 py-5">
          {groups.map((group) => {
            const live = group.items.filter((i) => noteOf(i.option).live).map((i) => i.label);
            const hint: ReactNode =
              group.disabledNote ??
              (group.id === "extras"
                ? te("source.userGroup")
                : live.length > 0
                  ? te("source.onlySome", { options: live.join("، ") })
                  : te("source.noneGroup"));
            return (
              <div key={group.id}>
                <ChipGroup
                  legend={group.title}
                  hint={typeof hint === "string" ? hint : undefined}
                  disabled={!!group.disabledNote}
                  selected={group.items.filter((i) => i.on).map((i) => i.id)}
                  onToggle={(id) => group.items.find((i) => i.id === id)?.toggle()}
                  items={group.items.map((i) => ({ value: i.id, label: i.label, Icon: i.Icon }))}
                />
                {group.id === "transport" && (
                  <div className="-mx-3 mt-2">
                    <RoundTripToggle draft={draft} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Sheet>
    </div>
  );
}
