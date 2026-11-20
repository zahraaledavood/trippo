import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { callMcpJson } from "@/mcp/client";
import type { City } from "@/features/types/city";
import { resolvePlace } from "./places";

/** Live search results. `null` from a search = MrBilit does not serve this place. */
export type Fetched<T> = { fetchedAt: string; items: T[] };

const money = z.number().int().nonnegative().nullish();
const stamp = <T>(items: T[]): Fetched<T> => ({ fetchedAt: new Date().toISOString(), items });

// ---------- Flights ----------

const FlightsSchema = z.object({
  flights: z.array(
    z.object({
      flight_id: z.string(),
      price_toman: money,
      seats_left: z.number().nullish(),
      cabin: z.string().nullish(),
      charter: z.boolean().nullish(),
      baggage: z.string().nullish(),
      segments: z.array(
        z.object({
          departure: z.string().nullish(),
          arrival: z.string().nullish(),
          stops: z.number().nullish(),
          flights: z.array(z.string()).nullish(),
          airline: z.string().nullish(),
        }),
      ),
    }),
  ),
});
export type MrbilitFlight = z.infer<typeof FlightsSchema>["flights"][number];

export async function searchFlights(origin: City, destination: City, date: string, adults: number) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const [from, to] = await Promise.all([resolvePlace(origin, "flight"), resolvePlace(destination, "flight")]);
  if (!from || !to) return null;
  const raw = await callMcpJson("mrbilit", "mb_search_flights", {
    origin: from,
    destination: to,
    date,
    adults,
    sort: "cheapest",
    limit: 20,
  });
  return stamp(FlightsSchema.parse(raw).flights);
}

// ---------- Trains ----------

const TrainsSchema = z.object({
  trains: z.array(
    z.object({
      train_number: z.union([z.string(), z.number()]).nullish(),
      company: z.string().nullish(),
      departure: z.string().nullish(),
      arrival: z.string().nullish(),
      classes: z.array(
        z.object({
          class_id: z.number().nullish(),
          wagon: z.string().nullish(),
          price_toman: money,
          seats_left: z.number().nullish(),
          bookable: z.boolean().nullish(),
        }),
      ),
    }),
  ),
});
export type MrbilitTrain = z.infer<typeof TrainsSchema>["trains"][number];

export async function searchTrains(origin: City, destination: City, date: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const [from, to] = await Promise.all([resolvePlace(origin, "train"), resolvePlace(destination, "train")]);
  if (from === null || to === null) return null;
  const raw = await callMcpJson("mrbilit", "mb_search_trains", {
    origin: from,
    destination: to,
    date,
    sort: "cheapest",
    limit: 20,
  });
  return stamp(TrainsSchema.parse(raw).trains);
}

// ---------- Intercity taxis ----------

const TaxisSchema = z.object({
  offers: z.array(
    z.object({
      offer_id: z.union([z.string(), z.number()]),
      class: z.string().nullish(),
      cars: z.string().nullish(),
      pickup: z.string().nullish(),
      price_toman: money,
      max_passengers: z.number().nullish(),
    }),
  ),
});
export type MrbilitTaxi = z.infer<typeof TaxisSchema>["offers"][number];

export async function searchTaxis(origin: City, destination: City, date: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const [from, to] = await Promise.all([resolvePlace(origin, "taxi"), resolvePlace(destination, "taxi")]);
  if (from === null || to === null) return null;
  const raw = await callMcpJson("mrbilit", "mb_search_taxis", { origin: from, destination: to, date, limit: 24 });
  return stamp(TaxisSchema.parse(raw).offers);
}

// ---------- Hotels ----------

const HotelsSchema = z.object({
  hotels: z.array(
    z.object({
      id: z.union([z.string(), z.number()]),
      name: z.string().nullish(),
      type: z.string().nullish(),
      stars: z.number().nullish(),
      price_toman: money,
      per_night_toman: money,
      meals: z.string().nullish(),
      cheapest_room_sleeps: z.number().nullish(),
    }),
  ),
});
export type MrbilitHotel = z.infer<typeof HotelsSchema>["hotels"][number];

export async function searchHotels(city: City, checkIn: string, checkOut: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const slug = await resolvePlace(city, "hotel");
  if (!slug) return null;
  const raw = await callMcpJson("mrbilit", "mb_search_hotels", {
    city: slug,
    check_in: checkIn,
    check_out: checkOut,
    sort: "cheapest",
    limit: 20,
  });
  return stamp(HotelsSchema.parse(raw).hotels);
}
