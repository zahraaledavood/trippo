import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { callMcpJson } from "@/mcp/client";
import type { City } from "@/features/types/city";

/**
 * Alibaba (alibaba.ir) through alibaba-ir-mcp. It takes Persian city names directly, so no
 * id lookup is needed. All prices are Toman.
 */
export type Fetched<T> = { fetchedAt: string; items: T[] };

const money = z.number().nonnegative().nullish();
const stamp = <T>(items: T[]): Fetched<T> => ({ fetchedAt: new Date().toISOString(), items });

const FlightsSchema = z.object({
  flights: z.array(
    z.object({
      airline: z.string().nullish(),
      flight: z.string(),
      departure: z.string().nullish(),
      arrival: z.string().nullish(),
      fare_class: z.string().nullish(),
      price_toman: money,
      seats_left: z.number().nullish(),
      charter: z.boolean().nullish(),
    }),
  ),
});
export type AlibabaFlight = z.infer<typeof FlightsSchema>["flights"][number];

export async function searchFlights(origin: City, destination: City, date: string, adults: number) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const raw = await callMcpJson("alibaba", "al_flights", {
    origin: origin.name,
    destination: destination.name,
    date,
    adults,
    sort: "price",
    limit: 20,
  });
  return stamp(FlightsSchema.parse(raw).flights);
}

const TrainsSchema = z.object({
  trains: z.array(
    z.object({
      train: z.union([z.string(), z.number()]),
      company: z.string().nullish(),
      class: z.string().nullish(),
      departure: z.string().nullish(),
      arrival: z.string().nullish(),
      price_toman: money,
      seats_left: z.number().nullish(),
    }),
  ),
});
export type AlibabaTrain = z.infer<typeof TrainsSchema>["trains"][number];

export async function searchTrains(origin: City, destination: City, date: string, passengers: number) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const raw = await callMcpJson("alibaba", "al_trains", {
    origin: origin.name,
    destination: destination.name,
    date,
    passengers,
    sort: "price",
    limit: 25,
  });
  return stamp(TrainsSchema.parse(raw).trains);
}

const BusesSchema = z.object({
  buses: z.array(
    z.object({
      company: z.string().nullish(),
      bus_type: z.string().nullish(),
      departure: z.string().nullish(),
      price_toman: money,
      seats_left: z.number().nullish(),
      from_terminal: z.string().nullish(),
    }),
  ),
});
export type AlibabaBus = z.infer<typeof BusesSchema>["buses"][number];

export async function searchBuses(origin: City, destination: City, date: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const raw = await callMcpJson("alibaba", "al_buses", {
    origin: origin.name,
    destination: destination.name,
    date,
    sort: "price",
    limit: 25,
  });
  return stamp(BusesSchema.parse(raw).buses);
}

const HotelsSchema = z.object({
  hotels: z.array(
    z.object({
      name: z.string().nullish(),
      stars: z.number().nullish(),
      price_total_toman: money,
      price_per_night_toman: money,
      meal_plan: z.string().nullish(),
      url: z.string().nullish(),
    }),
  ),
});
export type AlibabaHotel = z.infer<typeof HotelsSchema>["hotels"][number];

/** Prices are for one room holding `adults` people, for all nights. */
export async function searchHotels(city: City, checkIn: string, nights: number, adults: number) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const raw = await callMcpJson("alibaba", "al_hotels", {
    city: city.name,
    checkin: checkIn,
    nights,
    adults,
    sort: "price",
    limit: 20,
  });
  return stamp(HotelsSchema.parse(raw).hotels);
}

const StaysSchema = z.object({
  stays: z.array(
    z.object({
      id: z.union([z.string(), z.number()]),
      name: z.string().nullish(),
      type: z.string().nullish(),
      guests: z.number().nullish(),
      bedrooms: z.number().nullish(),
      price_total_toman: money,
      price_per_night_toman: money,
      url: z.string().nullish(),
    }),
  ),
});
export type AlibabaStay = z.infer<typeof StaysSchema>["stays"][number];

/** Villas and other holiday homes that fit `guests`, priced for the whole stay. */
export async function searchStays(city: City, checkIn: string, nights: number, guests: number) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const raw = await callMcpJson("alibaba", "al_stays", {
    destination: city.name,
    checkin: checkIn,
    nights,
    guests,
    sort: "price",
    limit: 30,
  });
  return stamp(StaysSchema.parse(raw).stays);
}
