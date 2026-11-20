import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { callMcpJson } from "@/mcp/client";
import { memoLookup } from "@/mcp/memo";
import { normalizeFa } from "@/lib/text/normalize-fa";
import type { City } from "@/features/types/city";

/** Holiday-home marketplaces: Jabama (jabama-mcp) and Otaghak (otaghak-mcp). Prices in Toman. */
export type Fetched<T> = { fetchedAt: string; items: T[] };
const stamp = <T>(items: T[]): Fetched<T> => ({ fetchedAt: new Date().toISOString(), items });
const money = z.number().nonnegative().nullish();

// ---------- Jabama ----------

const JabamaPlaceSchema = z.object({
  destinations: z.array(
    z.object({
      title: z.string().nullish(),
      kind: z.string().nullish(),
      search: z.record(z.string(), z.unknown()).nullish(),
    }),
  ),
});

/** jb_search_stays arguments for one of our cities, or null when Jabama has no such city. */
function jabamaCityArgs(city: City) {
  return memoLookup(`jabama:city:${city.id}`, async () => {
    const raw = await callMcpJson("jabama", "jb_find_destination", { query: city.name });
    const hit = JabamaPlaceSchema.parse(raw).destinations.find(
      (d) => d.kind === "city" && d.search && normalizeFa(d.title ?? "").startsWith(normalizeFa(city.name)),
    );
    return hit?.search ?? null;
  });
}

const JabamaStaysSchema = z.object({
  stays: z.array(
    z.object({
      code: z.union([z.string(), z.number()]),
      title: z.string().nullish(),
      type: z.string().nullish(),
      max_guests: z.number().nullish(),
      total_price: money,
      url: z.string().nullish(),
    }),
  ),
});
export type JabamaStay = z.infer<typeof JabamaStaysSchema>["stays"][number];

/** Jabama's own listing types. */
export const JABAMA_VILLA_TYPES = ["villa", "cottage"];
export const JABAMA_GUESTHOUSE_TYPES = ["suite", "apartment", "ecotourism", "traditional", "inn", "hostel"];

export async function searchJabama(
  city: City,
  checkIn: string,
  checkOut: string,
  guests: number,
  types: string[],
) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const args = await jabamaCityArgs(city);
  if (!args) return null;
  const raw = await callMcpJson("jabama", "jb_search_stays", {
    ...args,
    check_in: checkIn,
    check_out: checkOut,
    guests,
    types,
    sort: "cheapest",
    limit: 20,
  });
  return stamp(JabamaStaysSchema.parse(raw).stays);
}

// ---------- Otaghak ----------

const OtaghakPlaceSchema = z.object({
  places: z.array(z.object({ kind: z.string().nullish(), name: z.string().nullish(), slug: z.string().nullish() })),
});

function otaghakCitySlug(city: City) {
  return memoLookup(`otaghak:city:${city.id}`, async () => {
    const raw = await callMcpJson("otaghak", "ot_find_place", { query: city.name });
    const hit = OtaghakPlaceSchema.parse(raw).places.find(
      (p) => p.kind === "city" && p.slug && normalizeFa(p.name ?? "").startsWith(normalizeFa(city.name)),
    );
    return hit?.slug ?? null;
  });
}

const OtaghakRoomsSchema = z.object({
  rooms: z.array(
    z.object({
      id: z.union([z.string(), z.number()]),
      name: z.string().nullish(),
      type: z.string().nullish(),
      max_guests: z.number().nullish(),
      bedrooms: z.number().nullish(),
      stay_total: money,
      url: z.string().nullish(),
    }),
  ),
});
export type OtaghakRoom = z.infer<typeof OtaghakRoomsSchema>["rooms"][number];

/** All rooms for the dates and party; the caller splits villas from the rest by `type`. */
export async function searchOtaghak(city: City, checkIn: string, checkOut: string, guests: number) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const slug = await otaghakCitySlug(city);
  if (!slug) return null;
  const raw = await callMcpJson("otaghak", "ot_search_rooms", {
    city: [slug],
    check_in: checkIn,
    check_out: checkOut,
    guests,
    sort: "cheapest",
    limit: 30,
  });
  return stamp(OtaghakRoomsSchema.parse(raw).rooms);
}
