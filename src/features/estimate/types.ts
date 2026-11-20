/**
 * Trip estimate domain model.
 *
 * These types are the contract between the UI and whatever computes the estimate
 * (today: the Next.js server; later: a Python API). Keep them JSON-serializable:
 * no Dates, no class instances, no functions.
 */

export type TransportMode = "flight" | "bus" | "train" | "taxi";
export type StayType = "hotel" | "villa" | "guesthouse";
export type ExtraKind = "food" | "localTransport" | "activities";

export const TRANSPORT_MODES: readonly TransportMode[] = ["flight", "bus", "train", "taxi"];
export const STAY_TYPES: readonly StayType[] = ["hotel", "villa", "guesthouse"];
export const EXTRA_KINDS: readonly ExtraKind[] = ["food", "localTransport", "activities"];

/** One selectable option inside a cost group, e.g. `transport:bus` or `stay:villa`. */
export type OptionId =
  | `transport:${TransportMode}`
  | `stay:${StayType}`
  | `extra:${ExtraKind}`;

export type GroupId = "transport" | "stay" | "extras";

/** What the user asked for. Cities are referenced by our own city ids. */
export type TripQuery = {
  originId: number;
  destinationId: number;
  /** ISO date YYYY-MM-DD (Tehran calendar day). */
  startDate: string;
  /** Number of nights away. The return trip happens on `startDate + nights`. */
  nights: number;
  travelers: number;
  roundTrip: boolean;
  modes: TransportMode[];
  stays: StayType[];
  extras: ExtraKind[];
  /** Daily amount per person the user typed in themselves, in Toman. Never a guess of ours. */
  own: Partial<Record<ExtraKind, number>>;
};

/**
 * - `live`: retrieved from a provider for this exact route and date.
 * - `estimated`: built from live provider prices plus a stated assumption (`Quote.explain`),
 *   e.g. daily food = live meal prices × 2 meals. Never a figure without a live source.
 * - `user`: an amount the user entered for themselves.
 */
export type DataKind = "live" | "estimated" | "user";

/** What one unit of `unitPriceToman` buys. Different bases are never added blindly. */
export type PriceBasis =
  | "per-person-leg" // one seat, one direction
  | "per-vehicle-leg" // whole car, one direction
  | "per-unit-night" // one room / villa / unit, one night
  | "per-person-day" // daily spend per traveler
  | "per-person-once"; // one ticket per traveler (an event, a tour)

export type Quote = {
  id: string;
  option: OptionId;
  /** Provider display name, e.g. "MrBilit" or "Alibaba". */
  provider: string;
  /** Operator / listing name when it differs from the provider (bus company, hotel). */
  title: string;
  /** Short facts from the source: features, bus type. Already human-readable. */
  details: string[];
  /** Price tier, localized by the UI. */
  tier?: "budget" | "standard" | "premium";
  /**
   * How a derived figure was built, as a message key under `estimate.explain` plus its values,
   * e.g. food: live meal prices × meals per day. The UI must show it next to the price.
   */
  explain?: { key: string; values: Record<string, number> };
  departureAt: string | null;
  arrivalAt: string | null;
  /** Integer Toman for one unit of `basis`. */
  unitPriceToman: number;
  /** Upper bound when the source only gives a range. Defaults to `unitPriceToman`. */
  unitPriceMaxToman?: number;
  basis: PriceBasis;
  /** Guests one unit holds (rooms, villas, cars). Used to work out how many units are needed. */
  unitCapacity?: number;
  kind: DataKind;
  /** ISO timestamp of when the source data was fetched, if known. */
  fetchedAt: string | null;
  /** Where the user can continue on the provider's own site. */
  url: string | null;
};

export type OptionStatus =
  | { status: "ok"; quotes: Quote[] }
  | { status: "empty" } // provider answered, nothing for this route/date
  | { status: "error" } // provider failed
  | { status: "unavailable" }; // no source is connected for this option yet

export type OptionResult = OptionStatus & { option: OptionId };

export type CostRange = { min: number; max: number };

/** A priced quote, with the cost for the whole party and trip already applied. */
export type PricedQuote = {
  quote: Quote;
  /** How many units of `basis` the trip needs (seats × legs, rooms × nights...). */
  units: number;
  total: CostRange;
};

export type OptionEstimate = {
  option: OptionId;
  state: "ok" | "empty" | "error" | "unavailable";
  range: CostRange | null;
  /** Mixed when some quotes are live and some estimated. */
  kinds: DataKind[];
  quotes: PricedQuote[];
};

export type GroupEstimate = {
  group: GroupId;
  /**
   * `alternatives`: the user takes ONE of these options (transport, stay), so the range
   * spans the cheapest to the most expensive. `additive`: every option is added (extras).
   */
  mode: "alternatives" | "additive";
  options: OptionEstimate[];
  range: CostRange | null;
  /** `partial`: some selected options have no data. `missing`: none has data. */
  completeness: "complete" | "partial" | "missing";
};

export type TripEstimate = {
  query: TripQuery;
  legs: number;
  generatedAt: string;
  groups: GroupEstimate[];
  /** Sum of the groups that have data. `null` when no group has data. */
  total: CostRange | null;
  /** Groups the user selected that contribute nothing to `total`. */
  missingGroups: GroupId[];
  isComplete: boolean;
  /** True if any figure in the total is provider-estimated rather than a live price. */
  includesEstimates: boolean;
};

export function optionGroup(option: OptionId): GroupId {
  const prefix = option.split(":")[0];
  return prefix === "transport" ? "transport" : prefix === "stay" ? "stay" : "extras";
}

export function optionKey(option: OptionId): string {
  return option.split(":")[1];
}
