import type { OptionId } from "@/features/estimate/types";

/**
 * Which options have a real price source today, for hints in the search UI. Keep it in
 * step with the providers registered in `server/estimate-service.ts`.
 * - "live": prices come from a connected provider.
 * - "user": the user types the amount in themselves.
 * Anything not listed has no source yet and is never given a made-up price.
 */
export const OPTION_SOURCES: Partial<Record<OptionId, { kind: "live" | "user"; provider?: string }>> = {
  "transport:bus": { kind: "live", provider: "MrBilit" },
  "transport:flight": { kind: "live", provider: "MrBilit" },
  "transport:train": { kind: "live", provider: "MrBilit" },
  "transport:taxi": { kind: "live", provider: "MrBilit" },
  "stay:hotel": { kind: "live", provider: "MrBilit" },
  "stay:villa": { kind: "live", provider: "Jabama, Otaghak" },
  "stay:guesthouse": { kind: "live", provider: "Jabama, Otaghak" },
  "extra:food": { kind: "user" },
  "extra:localTransport": { kind: "user" },
  "extra:activities": { kind: "user" },
};
