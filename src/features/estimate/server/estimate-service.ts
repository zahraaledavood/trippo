import "server-only";
import { calculateEstimate, selectedOptions } from "@/features/estimate/calc";
import type { PriceProvider, ProviderContext } from "@/features/estimate/server/provider";
import { mrbilitProvider } from "@/features/estimate/server/providers/mrbilit";
import { staysProviders } from "@/features/estimate/server/providers/stays";
import { userAmountsProvider } from "@/features/estimate/server/providers/user-amounts";
import type { OptionId, OptionResult, TripEstimate, TripQuery } from "@/features/estimate/types";
import { getCityById } from "@/features/search/utils/search-cities";

/**
 * Registered sources. Adding an integration = adding one entry here (and to `sources.ts`).
 * Only real sources belong here: no mock, sample or made-up prices. An option without a
 * source is reported as "unavailable" and left out of the total.
 */
const PROVIDERS: PriceProvider[] = [mrbilitProvider, ...staysProviders, userAmountsProvider];

/** A slow provider must not hold the whole page hostage. */
const PROVIDER_TIMEOUT_MS = 25_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timed out after ${ms} ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function collectOption(option: OptionId, context: ProviderContext): Promise<OptionResult> {
  const providers = PROVIDERS.filter((p) => p.supports.includes(option));
  if (providers.length === 0) return { option, status: "unavailable" };

  const settled = await Promise.allSettled(
    providers.map((p) => withTimeout(p.getQuotes(option, context), PROVIDER_TIMEOUT_MS)),
  );

  settled.forEach((s, i) => {
    if (s.status === "rejected") {
      // console.warn (not console.error) so handled upstream timeouts do not trigger Next.js's Console Error overlay in RSC.
      const reason = s.reason instanceof Error ? s.reason.message : String(s.reason);
      console.warn(`[estimate] ${providers[i].id} ${option}: ${reason}`);
    }
  });

  const quotes = settled.flatMap((s) => (s.status === "fulfilled" ? s.value : []));
  if (quotes.length > 0) return { option, status: "ok", quotes };
  // Every provider failed → error. At least one answered with nothing → empty.
  return settled.every((s) => s.status === "rejected")
    ? { option, status: "error" }
    : { option, status: "empty" };
}

export class InvalidTripError extends Error {}

/** Collects prices from every provider for the selected options and prices the trip. */
export async function estimateTrip(query: TripQuery): Promise<TripEstimate> {
  const origin = getCityById(query.originId);
  const destination = getCityById(query.destinationId);
  if (!origin || !destination || origin.id === destination.id) {
    throw new InvalidTripError("Unknown or identical cities");
  }

  const context: ProviderContext = { query, origin, destination };
  const results = await Promise.all(
    selectedOptions(query).map((option) => collectOption(option, context)),
  );
  return calculateEstimate(query, results);
}
