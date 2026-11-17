import "server-only";
import { z } from "zod";
import { callMcpJson } from "@/mcp/client";
import { normalizeFa } from "@/lib/text/normalize-fa";
import type { City } from "@/features/types/city";

const FindPlaceSchema = z.object({
  cities: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      abroad: z.boolean(),
    }),
  ),
});

export type PlaceMode = "bus" | "taxi";

const globalForPlaces = globalThis as typeof globalThis & {
  mrbilitPlaces?: Map<string, Promise<number | null>>;
};
const cache = (globalForPlaces.mrbilitPlaces ??= new Map());

async function fetchPlaceId(city: City, mode: PlaceMode) {
  const raw = await callMcpJson("mrbilit", "mb_find_place", {
    query: city.name,
    mode,
  });
  const { cities } = FindPlaceSchema.parse(raw);
  const wanted = normalizeFa(city.name);

  const matches = cities.filter(
    (c) => !c.abroad && normalizeFa(c.name).startsWith(wanted),
  );
  // Prefer the "all terminals" entry. It covers every bus terminal of the city.
  const best = matches.find((c) => c.name.includes("همه پایانه")) ?? matches[0];
  return best?.id ?? null;
}

/** Returns MrBilit's id for one of our cities, or null if the mode has no such place. */
export function resolvePlace(city: City, mode: PlaceMode): Promise<number | null> {
  const key = `${mode}:${city.id}`;
  let pending = cache.get(key);
  if (!pending) {
    pending = fetchPlaceId(city, mode);
    cache.set(key, pending);
    pending.catch(() => cache.delete(key)); // do not cache failures
  }
  return pending;
}