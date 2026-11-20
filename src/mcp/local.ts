import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { callMcpJson, McpToolError } from "@/mcp/client";
import { memoLookup } from "@/mcp/memo";
import { normalizeFa } from "@/lib/text/normalize-fa";
import type { City } from "@/features/types/city";

/** Spending at the destination: Snappfood meals (snapp-mcp) and Tiwall events (tiwall-mcp). */
export type Fetched<T> = { fetchedAt: string; items: T[] };
const stamp = <T>(items: T[]): Fetched<T> => ({ fetchedAt: new Date().toISOString(), items });

// ---------- Snappfood ----------

const SnappCitiesSchema = z.object({
  cities: z.array(z.object({ title: z.string(), lat: z.number(), long: z.number() })),
});

function snappCityCenter(city: City) {
  return memoLookup(`snapp:city:${city.id}`, async () => {
    const raw = await callMcpJson("snapp", "list_cities", { query: city.name });
    const hit = SnappCitiesSchema.parse(raw).cities.find(
      (c) => normalizeFa(c.title) === normalizeFa(city.name),
    );
    return hit ? { lat: hit.lat, long: hit.long } : null;
  });
}

const MealsSchema = z.object({
  meals: z.array(
    z.object({
      title: z.string(),
      final_price: z.number().nonnegative(),
      vendor: z.string().nullish(),
    }),
  ),
});
export type SnappMeal = z.infer<typeof MealsSchema>["meals"][number];

/** Single-person meals (Snappfood's "meal for one") delivering to the city center today. */
export async function searchMeals(city: City) {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 7200 });
  const center = await snappCityCenter(city);
  if (!center) return null;
  const raw = await callMcpJson("snapp", "food_meal_for_one", { ...center, limit: 100 });
  return stamp(MealsSchema.parse(raw).meals);
}

// ---------- Tiwall ----------

const EventsSchema = z.object({
  events: z.array(
    z.object({
      slug: z.string(),
      url: z.string().nullish(),
      title: z.string().nullish(),
      kind: z.string().nullish(),
      venue: z.string().nullish(),
      price_min: z.number().nonnegative().nullish(),
      price_max: z.number().nonnegative().nullish(),
    }),
  ),
});
export type TiwallEvent = z.infer<typeof EventsSchema>["events"][number];

/** Bookable events in the city between the two dates (shows, concerts, tours, museums...). */
export async function searchEvents(city: City, fromDay: string, toDay: string) {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 7200 });
  try {
    const raw = await callMcpJson("tiwall", "tw_events", {
      city: city.name,
      from_day: fromDay,
      to_day: toDay,
      available_only: true,
      limit: 30,
    });
    return stamp(EventsSchema.parse(raw).events);
  } catch (error) {
    // Tiwall answers "No city called …" for cities it does not cover: that is "no events", not a failure.
    if (error instanceof McpToolError && /No city called/.test(error.message)) return null;
    throw error;
  }
}
