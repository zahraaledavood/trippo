import { z } from "zod";
import { addDays, isValidIsoDate } from "@/lib/date/jalaali";
import {
  EXTRA_KINDS,
  STAY_TYPES,
  TRANSPORT_MODES,
  type ExtraKind,
  type StayType,
  type TransportMode,
  type TripQuery,
} from "@/features/estimate/types";

/**
 * The URL is the single source of truth for a search, so results are shareable and
 * the same query string can later be forwarded unchanged to a Python API.
 *
 *   /search?from=…&to=…&date=YYYY-MM-DD&nights=3&travelers=2&round=1
 *          &modes=bus,train&stays=hotel&extras=food
 */

export const LIMITS = {
  nights: { min: 0, max: 30 },
  travelers: { min: 1, max: 9 },
  /** Daily amount per person a user may enter, in Toman. */
  own: { min: 1, max: 100_000_000 },
} as const;

export const DEFAULT_OPTIONS = {
  nights: 3,
  travelers: 1,
  roundTrip: true,
  modes: ["bus", "train"] as TransportMode[],
  stays: ["hotel"] as StayType[],
  extras: [] as ExtraKind[],
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function intInRange(value: string | undefined, min: number, max: number, fallback: number) {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}

/** Comma list filtered to the allowed values. Missing param → fallback; empty string → []. */
function list<T extends string>(value: string | undefined, allowed: readonly T[], fallback: T[]): T[] {
  if (value === undefined) return fallback;
  const picked = value.split(",").filter((v): v is T => (allowed as readonly string[]).includes(v));
  return allowed.filter((v) => picked.includes(v)); // stable order, no duplicates
}

const idSchema = z.coerce.number().int().positive();

/** Parses everything except the date, which depends on "today" and is resolved by the caller. */
export function parseTripParams(params: RawSearchParams): Omit<TripQuery, "startDate"> & {
  date: string | undefined;
} | null {
  const origin = idSchema.safeParse(first(params.from));
  const destination = idSchema.safeParse(first(params.to));
  if (!origin.success || !destination.success) return null;

  return {
    originId: origin.data,
    destinationId: destination.data,
    date: first(params.date),
    nights: intInRange(first(params.nights), LIMITS.nights.min, LIMITS.nights.max, DEFAULT_OPTIONS.nights),
    travelers: intInRange(
      first(params.travelers),
      LIMITS.travelers.min,
      LIMITS.travelers.max,
      DEFAULT_OPTIONS.travelers,
    ),
    roundTrip: first(params.round) !== "0",
    modes: list(first(params.modes), TRANSPORT_MODES, DEFAULT_OPTIONS.modes),
    stays: list(first(params.stays), STAY_TYPES, DEFAULT_OPTIONS.stays),
    extras: list(first(params.extras), EXTRA_KINDS, DEFAULT_OPTIONS.extras),
    own: Object.fromEntries(
      EXTRA_KINDS.flatMap((kind) => {
        const n = Number(first(params[`own_${kind}`]));
        return Number.isInteger(n) && n >= LIMITS.own.min && n <= LIMITS.own.max ? [[kind, n]] : [];
      }),
    ),
  };
}

export function toSearchQuery(query: TripQuery): Record<string, string> {
  return {
    from: String(query.originId),
    to: String(query.destinationId),
    date: query.startDate,
    nights: String(query.nights),
    travelers: String(query.travelers),
    round: query.roundTrip ? "1" : "0",
    modes: query.modes.join(","),
    stays: query.stays.join(","),
    extras: query.extras.join(","),
    ...Object.fromEntries(
      query.extras.flatMap((kind) => {
        const n = query.own[kind];
        return n ? [[`own_${kind}`, String(n)]] : [];
      }),
    ),
  };
}

/** The query without user-typed amounts: changing an amount should not reset the page. */
export function searchKey(query: TripQuery): string {
  return new URLSearchParams(toSearchQuery({ ...query, own: {} })).toString();
}

/** Full query with the start date resolved: a valid date from today on, else tomorrow. */
export function resolveTripQuery(params: RawSearchParams, today: string): TripQuery | null {
  const parsed = parseTripParams(params);
  if (!parsed) return null;
  const { date, ...rest } = parsed;
  const startDate = date && isValidIsoDate(date) && date >= today ? date : addDays(today, 1);
  return { ...rest, startDate };
}
