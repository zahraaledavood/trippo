import "server-only";
import type { City } from "@/features/types/city";
import type { OptionId, Quote, TripQuery } from "@/features/estimate/types";

export type ProviderContext = {
  query: TripQuery;
  origin: City;
  destination: City;
};

/**
 * One data source. Each integration (an MCP server, an HTTP API, a scraper, or later a
 * call to the Python backend) lives in its own file and implements this interface.
 *
 * Contract:
 * - Return `[]` when the source has nothing for this route/date.
 * - Throw when the source failed. The service turns that into an "error" state.
 * - Never return a price you do not have. Unknown prices are dropped, not zeroed.
 */
export type PriceProvider = {
  id: string;
  supports: readonly OptionId[];
  getQuotes(option: OptionId, context: ProviderContext): Promise<Quote[]>;
};
