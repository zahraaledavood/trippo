import "server-only";
import { toSearchQuery } from "@/features/estimate/search-params";
import { estimateTrip } from "@/features/estimate/server/estimate-service";
import type { TripEstimate, TripQuery } from "@/features/estimate/types";

/**
 * The one entry point the UI uses to get an estimate.
 *
 * Today it runs the TypeScript service in-process. Set `ESTIMATE_API_URL` (e.g. a future
 * Python/FastAPI service exposing `GET /estimate`) and the same call is forwarded there
 * with the same query string, returning the same `TripEstimate` JSON. No UI changes.
 */
export async function getEstimate(query: TripQuery): Promise<TripEstimate> {
  const remote = process.env.ESTIMATE_API_URL;
  if (!remote) return estimateTrip(query);

  const url = new URL(remote);
  for (const [key, value] of Object.entries(toSearchQuery(query))) {
    url.searchParams.set(key, value);
  }
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Estimate API responded ${response.status}`);
  return (await response.json()) as TripEstimate;
}
