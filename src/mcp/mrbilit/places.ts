import "server-only";
import { z } from "zod";
import { callMcpJson } from "@/mcp/client";
import { memoLookup } from "@/mcp/memo";
import { normalizeFa } from "@/lib/text/normalize-fa";
import type { City } from "@/features/types/city";

export type PlaceMode = "bus" | "taxi" | "flight" | "train" | "hotel";

const RoadSchema = z.object({
  cities: z.array(z.object({ id: z.number(), name: z.string(), abroad: z.boolean().optional() })),
});
const FlightSchema = z.object({
  airports: z.array(z.object({ code: z.string(), city: z.string().nullish() })),
});
const TrainSchema = z.object({
  stations: z.array(z.object({ id: z.number(), name: z.string() })),
});
const HotelSchema = z.object({
  cities: z.array(z.object({ name: z.string().nullish(), slug: z.string().nullish() })),
});

const startsWithCity = (name: string | null | undefined, city: City) =>
  !!name && normalizeFa(name).startsWith(normalizeFa(city.name));

async function fetchPlace(city: City, mode: PlaceMode): Promise<string | number | null> {
  const raw = await callMcpJson("mrbilit", "mb_find_place", { query: city.name, mode });
  switch (mode) {
    case "bus":
    case "taxi": {
      const matches = RoadSchema.parse(raw).cities.filter((c) => !c.abroad && startsWithCity(c.name, city));
      // Prefer the "all terminals" entry. It covers every terminal of the city.
      return (matches.find((c) => c.name.includes("همه پایانه")) ?? matches[0])?.id ?? null;
    }
    case "flight":
      return FlightSchema.parse(raw).airports.find((a) => startsWithCity(a.city, city))?.code ?? null;
    case "train": {
      const stations = TrainSchema.parse(raw).stations.filter((s) => startsWithCity(s.name, city));
      return (stations.find((s) => normalizeFa(s.name) === normalizeFa(city.name)) ?? stations[0])?.id ?? null;
    }
    case "hotel":
      return HotelSchema.parse(raw).cities.find((c) => startsWithCity(c.name, city))?.slug ?? null;
  }
}

/** MrBilit's code for one of our cities in a given search, or null if it has none. */
export function resolvePlace(city: City, mode: "bus" | "taxi" | "train"): Promise<number | null>;
export function resolvePlace(city: City, mode: "flight" | "hotel"): Promise<string | null>;
export function resolvePlace(city: City, mode: PlaceMode): Promise<string | number | null> {
  return memoLookup(`mrbilit:${mode}:${city.id}`, () => fetchPlace(city, mode));
}
