/**
 * Pure pricing logic. No I/O, no React, no Next.js. Given the same query and provider
 * results it always returns the same estimate, so it can be unit-tested and ported to
 * the Python backend one-to-one.
 *
 * Rules
 * - Transport options are alternatives: the traveller takes one of them. The group range
 *   runs from the cheapest quote to the most expensive one across the selected modes.
 * - Stay options are alternatives too, priced per unit (room, villa) per night.
 * - Extras are additive: every selected extra is added on top.
 * - The total only sums groups that have data. Missing groups are reported, never
 *   counted as zero.
 */
import {
  optionGroup,
  type CostRange,
  type GroupEstimate,
  type GroupId,
  type OptionEstimate,
  type OptionId,
  type OptionResult,
  type PricedQuote,
  type Quote,
  type TripEstimate,
  type TripQuery,
} from "@/features/estimate/types";

/** Default guests per unit when a quote does not say. */
export const DEFAULT_CAPACITY = {
  "per-vehicle-leg": 4,
  "per-unit-night": 2,
} as const;

export function legsFor(query: Pick<TripQuery, "roundTrip">): number {
  return query.roundTrip ? 2 : 1;
}

/** Days of daily spending: arrival day through departure day. */
export function daysFor(query: Pick<TripQuery, "nights">): number {
  return query.nights + 1;
}

/** Options the query asks for, in display order. Stays are skipped for same-day trips. */
export function selectedOptions(query: TripQuery): OptionId[] {
  return [
    ...query.modes.map((m) => `transport:${m}` as const),
    ...(query.nights > 0 ? query.stays.map((s) => `stay:${s}` as const) : []),
    ...query.extras.map((e) => `extra:${e}` as const),
  ];
}

export function unitsFor(quote: Quote, query: TripQuery): number {
  const legs = legsFor(query);
  switch (quote.basis) {
    case "per-person-leg":
      return query.travelers * legs;
    case "per-vehicle-leg":
      return Math.ceil(query.travelers / (quote.unitCapacity ?? DEFAULT_CAPACITY["per-vehicle-leg"])) * legs;
    case "per-unit-night":
      return Math.ceil(query.travelers / (quote.unitCapacity ?? DEFAULT_CAPACITY["per-unit-night"])) * query.nights;
    case "per-person-day":
      return query.travelers * daysFor(query);
    case "per-person-once":
      return query.travelers;
  }
}

export function priceQuote(quote: Quote, query: TripQuery): PricedQuote {
  const units = unitsFor(quote, query);
  return {
    quote,
    units,
    total: {
      min: quote.unitPriceToman * units,
      max: (quote.unitPriceMaxToman ?? quote.unitPriceToman) * units,
    },
  };
}

function spanOf(ranges: CostRange[]): CostRange | null {
  if (ranges.length === 0) return null;
  return {
    min: Math.min(...ranges.map((r) => r.min)),
    max: Math.max(...ranges.map((r) => r.max)),
  };
}

function sumOf(ranges: CostRange[]): CostRange | null {
  if (ranges.length === 0) return null;
  return ranges.reduce((acc, r) => ({ min: acc.min + r.min, max: acc.max + r.max }));
}

function estimateOption(result: OptionResult, query: TripQuery): OptionEstimate {
  if (result.status !== "ok" || result.quotes.length === 0) {
    return {
      option: result.option,
      state: result.status === "ok" ? "empty" : result.status,
      range: null,
      kinds: [],
      quotes: [],
    };
  }
  const quotes = result.quotes
    .map((q) => priceQuote(q, query))
    .sort((a, b) => a.total.min - b.total.min);
  return {
    option: result.option,
    state: "ok",
    range: spanOf(quotes.map((q) => q.total)),
    kinds: [...new Set(quotes.map((q) => q.quote.kind))],
    quotes,
  };
}

const GROUP_ORDER: GroupId[] = ["transport", "stay", "extras"];

export function calculateEstimate(
  query: TripQuery,
  results: OptionResult[],
  generatedAt: string = new Date().toISOString(),
): TripEstimate {
  const wanted = new Set(selectedOptions(query));
  const options = results.filter((r) => wanted.has(r.option)).map((r) => estimateOption(r, query));

  const groups: GroupEstimate[] = GROUP_ORDER.flatMap((group) => {
    const inGroup = options.filter((o) => optionGroup(o.option) === group);
    if (inGroup.length === 0) return [];

    const mode = group === "extras" ? "additive" : "alternatives";
    const priced = inGroup.filter((o) => o.range !== null);
    const ranges = priced.map((o) => o.range as CostRange);

    // An additive group with a hole would understate the cost, so it reports the
    // known part as a range but is still flagged partial.
    const range = mode === "alternatives" ? spanOf(ranges) : sumOf(ranges);
    const completeness =
      priced.length === 0 ? "missing" : priced.length < inGroup.length ? "partial" : "complete";

    return [{ group, mode, options: inGroup, range, completeness }];
  });

  const contributing = groups.filter((g) => g.range !== null);
  const total = sumOf(contributing.map((g) => g.range as CostRange));

  return {
    query,
    legs: legsFor(query),
    generatedAt,
    groups,
    total,
    missingGroups: groups.filter((g) => g.completeness === "missing").map((g) => g.group),
    isComplete: groups.length > 0 && groups.every((g) => g.completeness === "complete"),
    includesEstimates: contributing.some((g) =>
      g.options.some((o) => o.kinds.includes("estimated")),
    ),
  };
}
