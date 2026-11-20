"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Pencil } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ChipGroup } from "@/components/ui/chip-group";
import { Sheet } from "@/components/ui/sheet";
import type { TripQuery } from "@/features/estimate/types";
import { RoundTripToggle, useGroups } from "@/features/search/components/preference-picker";
import { DateRangeField, RouteField, TravelersField } from "@/features/search/components/trip-fields";
import { useTripDraft, type TripDraft } from "@/features/search/use-trip-draft";
import type { City } from "@/features/types/city";
import { addDays, formatJalali } from "@/lib/date/jalaali";
import { isolate } from "@/lib/text/isolate";

type TripBarProps = {
  origin: City;
  destination: City;
  query: TripQuery;
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 border-t border-line py-4 first:border-t-0 md:grid-cols-[6rem_minmax(0,1fr)] md:items-center md:gap-4 md:border-0 md:py-2">
      <span className="text-sm font-bold text-muted">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function TripEditor({ draft, formId, onDone }: { draft: TripDraft; formId: string; onDone: () => void }) {
  const te = useTranslations("estimate");
  const groups = useGroups(draft);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.submit()) onDone();
  }

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="mx-auto max-w-[74rem] py-4 md:py-6">
      <div className="grid md:gap-x-14 lg:grid-cols-2">
        <div>
          <Row label={te("edit.route")}>
            <RouteField draft={draft} />
          </Row>
          <Row label={te("edit.dates")}>
            <DateRangeField draft={draft} />
          </Row>
          <Row label={te("form.travelers")}>
            <TravelersField draft={draft} />
          </Row>
        </div>
        <div>
          {groups.map((group) => (
            <Row key={group.id} label={group.title}>
              <ChipGroup
                legend={group.title}
                hideLegend
                hint={group.disabledNote}
                disabled={!!group.disabledNote}
                selected={group.items.filter((i) => i.on).map((i) => i.id)}
                onToggle={(id) => group.items.find((i) => i.id === id)?.toggle()}
                items={group.items.map((i) => ({ value: i.id, label: i.label }))}
              />
              {group.id === "transport" && (
                <div className="-mx-3 mt-1">
                  <RoundTripToggle draft={draft} />
                </div>
              )}
            </Row>
          ))}
        </div>
      </div>
      {draft.error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {draft.error}
        </p>
      )}
    </form>
  );
}

/** What was searched, in one line, with a single way to change it. */
export function TripBar({ origin, destination, query }: TripBarProps) {
  const t = useTranslations();
  const te = useTranslations("estimate");
  const locale = useLocale();
  const [editing, setEditing] = useState(false);
  // Remount the editor each time it opens, so it starts from the current search.
  const [editorKey, setEditorKey] = useState(0);
  const short = { day: "numeric", month: "long" } as const;
  const dates =
    query.nights > 0
      ? te("tripBar.dates", {
          start: formatJalali(query.startDate, locale, short),
          end: formatJalali(addDays(query.startDate, query.nights), locale, short),
        })
      : formatJalali(query.startDate, locale, short);
  const nights = te("form.nightsValue", { count: query.nights });
  const travelers = te("form.travelersValue", { count: query.travelers });

  return (
    <div className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[74rem] flex-wrap items-center gap-x-7 gap-y-1 px-4 py-3 sm:px-6 lg:py-4">
        <h1 className="text-lg font-black sm:text-[22px]">
          {te("tripBar.route", { origin: isolate(origin.name), destination: isolate(destination.name) })}
        </h1>
        <div className="order-last flex basis-full flex-wrap gap-x-6 text-sm text-muted md:order-none md:basis-auto md:text-[15px]">
          <p>
            <span className="font-bold text-ink">{dates}</span>
            {query.nights > 0 && `، ${nights}`}
          </p>
          <p>
            <span className="font-bold text-ink">{travelers}</span>
            {`، ${query.roundTrip ? te("form.roundTrip") : te("form.oneWay")}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditorKey((k) => k + 1);
            setEditing(true);
          }}
          className="ms-auto inline-flex min-h-11 items-center gap-2 rounded-xl border border-ink px-4 text-[15px] font-bold transition hover:bg-ink/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
        >
          <Pencil aria-hidden className="size-4" />
          <span className="sm:hidden">{te("edit.short")}</span>
          <span className="hidden sm:inline">{te("edit.title")}</span>
        </button>
      </div>

      <Sheet
        variant="panel"
        open={editing}
        onClose={() => setEditing(false)}
        title={te("edit.title")}
        closeLabel={t("common.close")}
        footer={
          <div className="mx-auto flex max-w-[74rem] flex-wrap items-center gap-3">
            <p className="hidden flex-1 text-[13px] text-muted md:block">{te("edit.note")}</p>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="hidden min-h-12 rounded-xl px-5 text-[15px] font-bold hover:bg-ink/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info md:block"
            >
              {te("edit.cancel")}
            </button>
            <button
              type="submit"
              form="trip-editor"
              className="min-h-12 w-full rounded-xl bg-brand px-7 text-base font-extrabold text-ink transition hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info focus-visible:ring-offset-2 md:w-auto"
            >
              {te("edit.submit")}
            </button>
          </div>
        }
      >
        {editing && <EditorBody key={editorKey} origin={origin} destination={destination} query={query} onDone={() => setEditing(false)} />}
      </Sheet>
    </div>
  );
}

function EditorBody({ origin, destination, query, onDone }: TripBarProps & { onDone: () => void }) {
  const draft = useTripDraft({ ...query, origin, destination });
  return <TripEditor draft={draft} formId="trip-editor" onDone={onDone} />;
}
