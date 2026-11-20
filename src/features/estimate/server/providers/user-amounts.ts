import "server-only";
import type { PriceProvider } from "@/features/estimate/server/provider";
import { EXTRA_KINDS, type ExtraKind, type OptionId, type Quote } from "@/features/estimate/types";

/** Daily amounts the user typed in. Returns nothing until they do; never fills in a guess. */
export const userAmountsProvider: PriceProvider = {
  id: "user-amounts",
  supports: EXTRA_KINDS.map((k): OptionId => `extra:${k}`),
  async getQuotes(option, { query }) {
    const kind = option.split(":")[1] as ExtraKind;
    const amount = query.own[kind];
    if (!amount) return [];
    const quote: Quote = {
      id: `user-${kind}`,
      option,
      provider: "user",
      title: "user",
      details: [],
      departureAt: null,
      arrivalAt: null,
      unitPriceToman: amount,
      basis: "per-person-day",
      kind: "user",
      fetchedAt: null,
      url: null,
    };
    return [quote];
  },
};
