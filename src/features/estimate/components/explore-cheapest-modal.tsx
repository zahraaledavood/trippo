"use client";

import { useEffect, useId, useState } from "react";
import {
  Bed,
  Building2,
  Bus,
  Car,
  Castle,
  Check,
  ChevronDown,
  ExternalLink,
  Home,
  Info,
  Plane,
  Sparkles,
  TrainFront,
  Users,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { moneyFormatter } from "@/features/estimate/components/format";
import { VillaBadge } from "@/features/estimate/components/villa-badge";
import {
  optionKey,
  type OptionId,
  type PricedQuote,
  type StayType,
  type TransportMode,
  type TripEstimate,
} from "@/features/estimate/types";
import { formatClock, getDurationMinutes } from "@/features/trips/utils/trip-time";

type ExploreCheapestModalProps = {
  open: boolean;
  onClose: () => void;
  estimate: TripEstimate;
};

function getOptionIcon(option: OptionId, title: string) {
  if (option === "transport:flight") return Plane;
  if (option === "transport:train") return TrainFront;
  if (option === "transport:bus") return Bus;
  if (option === "transport:taxi") return Car;
  if (option === "stay:hotel") return Building2;
  if (option === "stay:villa") {
    return title.includes("کلبه") ? Home : Castle;
  }
  return Bed;
}

export function ExploreCheapestModal({ open, onClose, estimate }: ExploreCheapestModalProps) {
  const t = useTranslations("estimate");
  const te = useTranslations("estimate.exploreCheapest");
  const locale = useLocale();
  const money = moneyFormatter(locale);
  const titleId = useId();

  const [activeTab, setActiveTab] = useState<"transport" | "stay">("transport");
  const [transportFilter, setTransportFilter] = useState<"all" | TransportMode>("all");
  const [stayFilter, setStayFilter] = useState<"all" | StayType>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Extract all transportation quotes and sort ascending by price
  const transportQuotes: PricedQuote[] = (
    estimate.groups.find((g) => g.group === "transport")?.options.flatMap((o) => o.quotes) ?? []
  ).sort((a, b) => a.total.min - b.total.min);

  // Extract all accommodation quotes and sort ascending by price
  const stayQuotes: PricedQuote[] = (
    estimate.groups.find((g) => g.group === "stay")?.options.flatMap((o) => o.quotes) ?? []
  ).sort((a, b) => a.total.min - b.total.min);

  // Track user-selected cheapest options (defaults to #1 cheapest of each)
  const [selectedTransportId, setSelectedTransportId] = useState<string | null>(
    transportQuotes[0]?.quote.id ?? null,
  );
  const [selectedStayId, setSelectedStayId] = useState<string | null>(
    stayQuotes[0]?.quote.id ?? null,
  );

  // Update defaults when quotes change
  useEffect(() => {
    if (transportQuotes[0] && !selectedTransportId) {
      setSelectedTransportId(transportQuotes[0].quote.id);
    }
  }, [transportQuotes, selectedTransportId]);

  useEffect(() => {
    if (stayQuotes[0] && !selectedStayId) {
      setSelectedStayId(stayQuotes[0].quote.id);
    }
  }, [stayQuotes, selectedStayId]);

  // Lock body scroll and handle Escape key
  useEffect(() => {
    if (!open) return;
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalStyle;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  // Filter transport quotes by mode
  const filteredTransport = transportQuotes.filter((item) => {
    if (transportFilter === "all") return true;
    return item.quote.option === `transport:${transportFilter}`;
  });

  // Filter stay quotes by stay type
  const filteredStay = stayQuotes.filter((item) => {
    if (stayFilter === "all") return true;
    return item.quote.option === `stay:${stayFilter}`;
  });

  const availableModes = Array.from(
    new Set(transportQuotes.map((q) => optionKey(q.quote.option) as TransportMode)),
  );
  const availableStays = Array.from(
    new Set(stayQuotes.map((q) => optionKey(q.quote.option) as StayType)),
  );

  // Selected quotes for the budget calculator
  const selectedTransport = transportQuotes.find((q) => q.quote.id === selectedTransportId);
  const selectedStay = stayQuotes.find((q) => q.quote.id === selectedStayId);

  const combinedTotal =
    (selectedTransport?.total.min ?? 0) + (selectedStay?.total.min ?? 0);

  const currentQuotes = activeTab === "transport" ? filteredTransport : filteredStay;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col rounded-3xl bg-white text-ink shadow-[0_24px_70px_rgba(30,36,48,0.25)] focus-visible:outline-none">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0 pr-3">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-500 text-white">
                <Sparkles aria-hidden className="size-4" />
              </span>
              <h2 id={titleId} className="text-lg font-black sm:text-xl">
                {te("modalTitle")}
              </h2>
            </div>
            <p className="mt-1 text-xs text-muted sm:text-sm">
              {te("modalSubtitle")}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={te("close")}
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        {/* Category Tabs: Transportation & Accommodation */}
        <div className="shrink-0 border-b border-line/70 bg-[#FBFBFC] px-5 pt-3 sm:px-6">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("transport")}
              className={`flex flex-1 items-center justify-center gap-2 border-b-2 py-3 text-sm font-extrabold transition sm:text-base ${
                activeTab === "transport"
                  ? "border-ink text-ink"
                  : "border-transparent text-muted hover:text-ink/80"
              }`}
            >
              <Bus aria-hidden className="size-4.5 shrink-0" />
              <span>{te("tabTransport")}</span>
              {transportQuotes.length > 0 && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900">
                  {te("from", { price: money.one(transportQuotes[0].total.min) })} {t("toman")}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("stay")}
              className={`flex flex-1 items-center justify-center gap-2 border-b-2 py-3 text-sm font-extrabold transition sm:text-base ${
                activeTab === "stay"
                  ? "border-ink text-ink"
                  : "border-transparent text-muted hover:text-ink/80"
              }`}
            >
              <Building2 aria-hidden className="size-4.5 shrink-0" />
              <span>{te("tabStay")}</span>
              {stayQuotes.length > 0 && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900">
                  {te("from", { price: money.one(stayQuotes[0].total.min) })} {t("toman")}
                </span>
              )}
            </button>
          </div>

          {/* Subcategory filter pills */}
          <div className="flex flex-wrap items-center gap-1.5 py-3">
            {activeTab === "transport" ? (
              <>
                <button
                  type="button"
                  onClick={() => setTransportFilter("all")}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    transportFilter === "all"
                      ? "bg-ink text-white"
                      : "bg-ink/[0.04] text-muted hover:bg-ink/[0.08]"
                  }`}
                >
                  {te("allModes")} ({transportQuotes.length})
                </button>
                {availableModes.map((mode) => {
                  const count = transportQuotes.filter(
                    (q) => q.quote.option === `transport:${mode}`,
                  ).length;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setTransportFilter(mode)}
                      className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                        transportFilter === mode
                          ? "bg-ink text-white"
                          : "bg-ink/[0.04] text-muted hover:bg-ink/[0.08]"
                      }`}
                    >
                      {t(`mode.${mode}`)} ({count})
                    </button>
                  );
                })}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setStayFilter("all")}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    stayFilter === "all"
                      ? "bg-ink text-white"
                      : "bg-ink/[0.04] text-muted hover:bg-ink/[0.08]"
                  }`}
                >
                  {te("allStays")} ({stayQuotes.length})
                </button>
                {availableStays.map((stay) => {
                  const count = stayQuotes.filter((q) => q.quote.option === `stay:${stay}`).length;
                  return (
                    <button
                      key={stay}
                      type="button"
                      onClick={() => setStayFilter(stay)}
                      className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                        stayFilter === stay
                          ? "bg-ink text-white"
                          : "bg-ink/[0.04] text-muted hover:bg-ink/[0.08]"
                      }`}
                    >
                      {t(`stay.${stay}`)} ({count})
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>

        {/* Quotes List (Sorted from cheapest to most expensive) */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
          {currentQuotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Info aria-hidden className="size-10 text-muted/50" />
              <p className="mt-3 text-sm font-semibold text-muted">
                {activeTab === "transport" ? te("noTransport") : te("noStay")}
              </p>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {currentQuotes.map((priced, index) => {
                const { quote, total, units } = priced;
                const Icon = getOptionIcon(quote.option, quote.title);
                const isFirst = index === 0;
                const isSelected =
                  activeTab === "transport"
                    ? selectedTransportId === quote.id
                    : selectedStayId === quote.id;
                const isExpanded = expandedId === quote.id;

                const minutes = quote.departureAt
                  ? getDurationMinutes(quote.departureAt, quote.arrivalAt)
                  : null;
                const hours = minutes === null ? 0 : Math.floor(minutes / 60);
                const rest = minutes === null ? 0 : Math.round(minutes % 60);

                const unit = {
                  min: quote.unitPriceToman,
                  max: quote.unitPriceMaxToman ?? quote.unitPriceToman,
                };

                return (
                  <li
                    key={quote.id}
                    className={`rounded-2xl border transition ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-50/20 shadow-sm"
                        : "border-line bg-white hover:border-ink/20"
                    }`}
                  >
                    <div className="p-4 sm:p-5">
                      {/* Top ribbon: Rank / Cheapest badge & Provider */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                        <div className="flex items-center gap-2">
                          {isFirst ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-black text-white">
                              <Sparkles aria-hidden className="size-3" />
                              {te("cheapestBadge")}
                            </span>
                          ) : (
                            <span className="rounded-md bg-ink/[0.06] px-2 py-0.5 text-xs font-bold text-muted">
                              {te("rank", { rank: index + 1 })}
                            </span>
                          )}
                          <VillaBadge provider={quote.provider} />
                        </div>

                        {/* Radio selection toggle */}
                        <button
                          type="button"
                          onClick={() => {
                            if (activeTab === "transport") {
                              setSelectedTransportId(quote.id);
                            } else {
                              setSelectedStayId(quote.id);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                            isSelected
                              ? "bg-emerald-600 text-white"
                              : "bg-ink/[0.05] text-ink hover:bg-ink/[0.09]"
                          }`}
                        >
                          <Check
                            aria-hidden
                            className={`size-3.5 ${isSelected ? "opacity-100" : "opacity-30"}`}
                          />
                          <span>{isSelected ? te("selected") : te("selectOption")}</span>
                        </button>
                      </div>

                      {/* Main Info Row */}
                      <div className="mt-2 grid grid-cols-1 items-start gap-4 md:grid-cols-[auto_minmax(0,1.4fr)_minmax(0,1fr)_auto]">
                        {/* Icon */}
                        <div className="hidden size-11 items-center justify-center rounded-xl bg-ink/[0.04] text-ink/80 md:flex">
                          <Icon aria-hidden className="size-5" />
                        </div>

                        {/* Title and details */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Icon aria-hidden className="size-4 shrink-0 text-muted md:hidden" />
                            <h3 className="truncate font-extrabold text-ink sm:text-base">
                              {quote.title}
                            </h3>
                          </div>
                          {quote.details.length > 0 && (
                            <p className="mt-1 line-clamp-1 text-xs text-muted">
                              {quote.details.join("، ")}
                            </p>
                          )}
                        </div>

                        {/* Timing (Transport) or Capacity (Stay) */}
                        <div className="text-xs text-muted">
                          {quote.departureAt ? (
                            <div>
                              <span className="font-bold tabular-nums text-ink">
                                <time dateTime={quote.departureAt}>
                                  {formatClock(quote.departureAt, locale)}
                                </time>
                                {quote.arrivalAt && (
                                  <>
                                    {" "}
                                    {t("quote.to")}{" "}
                                    <time dateTime={quote.arrivalAt}>
                                      {formatClock(quote.arrivalAt, locale)}
                                    </time>
                                  </>
                                )}
                              </span>
                              {minutes !== null && (
                                <p className="mt-0.5 text-muted">
                                  {hours > 0 && rest > 0
                                    ? t("quote.durationBoth", { hours, minutes: rest })
                                    : hours > 0
                                      ? t("quote.durationHours", { count: hours })
                                      : t("quote.durationMinutes", { count: rest })}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {quote.unitCapacity && (
                                <span className="inline-flex items-center gap-1 rounded bg-ink/[0.04] px-1.5 py-0.5 font-medium">
                                  <Users aria-hidden className="size-3" />
                                  {te("capacity")}: {quote.unitCapacity}
                                </span>
                              )}
                              <span className="rounded bg-ink/[0.04] px-1.5 py-0.5 font-medium">
                                {t(`basis.${quote.basis}`)}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Price & Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-3 md:flex-col md:items-end md:justify-center">
                          <div className="text-start md:text-end">
                            <span className="text-base font-black tabular-nums text-ink sm:text-lg">
                              {money.range(total)}{" "}
                              <span className="text-xs font-bold text-ink/70">{t("toman")}</span>
                            </span>
                            <span className="block text-[11px] text-muted tabular-nums">
                              {money.range(unit)} {t("toman")} / {t(`basis.${quote.basis}`)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Toggle Details Button */}
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : quote.id)}
                              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-line px-2.5 text-xs font-bold text-muted hover:border-ink/20 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
                            >
                              <span>{isExpanded ? te("hideDetails") : te("details")}</span>
                              <ChevronDown
                                aria-hidden
                                className={`size-3.5 transition ${isExpanded ? "rotate-180" : ""}`}
                              />
                            </button>

                            {/* Book Now Button */}
                            {quote.url ? (
                              <a
                                href={quote.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-100 px-3 text-xs font-bold text-white transition hover:bg-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
                              >
                                <span>{te("bookNow", { provider: quote.provider })}</span>
                                <ExternalLink aria-hidden className="size-3.5" />
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      {/* Expandable Detailed Information */}
                      {isExpanded && (
                        <div className="mt-4 border-t border-dashed border-line pt-4 text-xs">
                          <h4 className="mb-2 font-bold text-ink">{te("breakdownTitle")}</h4>
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                            <div className="rounded-xl bg-[#F8F9FA] p-2.5">
                              <span className="text-muted">{te("pricingBasis")}:</span>
                              <p className="font-bold text-ink">{t(`basis.${quote.basis}`)}</p>
                              <p className="tabular-nums text-muted">
                                {money.range(unit)} {t("toman")} × {units} {t("form.travelers")}
                              </p>
                            </div>

                            <div className="rounded-xl bg-[#F8F9FA] p-2.5">
                              <span className="text-muted">{te("sourceInfo", { provider: quote.provider })}</span>
                              <p className="font-bold text-emerald-700">قیمت واقعی و به‌روز</p>
                            </div>

                            {quote.details.length > 0 && (
                              <div className="rounded-xl bg-[#F8F9FA] p-2.5 sm:col-span-2 md:col-span-1">
                                <span className="text-muted">ویژگی‌ها:</span>
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {quote.details.map((d, i) => (
                                    <span key={i} className="rounded bg-white px-1.5 py-0.5 font-medium border border-line/60">
                                      {d}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {quote.url && (
                            <div className="mt-3 flex justify-end">
                              <a
                                href={quote.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-100 px-4 text-xs font-extrabold text-white transition hover:bg-emerald-600"
                              >
                                <span>{te("bookNow", { provider: quote.provider })}</span>
                                <ExternalLink aria-hidden className="size-4" />
                              </a>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Sticky Summary & Booking Footer */}
        <div className="shrink-0 border-t border-line bg-[#FAFBFB] p-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="block text-xs font-semibold text-muted">
                {te("combinedTotal")}
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-black tabular-nums text-ink sm:text-2xl">
                  {money.one(combinedTotal)}
                </span>
                <span className="text-xs font-bold text-ink/80">{t("toman")}</span>
              </div>
              <p className="text-[11px] text-muted">
                {selectedTransport ? selectedTransport.quote.title : "—"} +{" "}
                {selectedStay ? selectedStay.quote.title : "—"}
              </p>
            </div>

            {/* Direct Booking Actions */}
            <div className="flex flex-wrap items-center gap-2">
              {selectedTransport?.quote.url && (
                <a
                  href={selectedTransport.quote.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex  min-h-11 items-center justify-center gap-1.5 rounded-xl border border-ink/20 bg-white px-3.5 text-xs font-bold text-ink transition hover:bg-ink/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
                >
                  <span>{te("bookTransport")}</span>
                  <ExternalLink aria-hidden className="size-3.5" />
                </a>
              )}

              {selectedStay?.quote.url && (
                <a
                  href={selectedStay.quote.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-emerald-100 px-4 text-xs font-extrabold text-white transition hover:bg-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
                >
                  <span>{te("bookStay")}</span>
                  <ExternalLink aria-hidden className="size-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
