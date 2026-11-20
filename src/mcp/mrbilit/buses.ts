import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { callMcpJson } from "@/mcp/client";
import { resolvePlace } from "./places";
import type { City } from "@/features/types/city";
import type { ModeResult, TripOption } from "@/features/trips/types";

const BusSchema = z.object({
  bus_id: z.number(),
  company: z.string(),
  from: z.string(),
  to: z.string(),
  departure: z.string(),
  arrival: z.string().nullish(),
  price_toman: z.number().int().nonnegative().nullish(),
  seats_left: z.number().int().nullish(),
  vip: z.boolean().optional(),
  bus: z.string().optional(),
  features: z.array(z.string()).optional(),
});

const BusSearchSchema = z.object({ buses: z.array(BusSchema) });

export async function searchBuses(
  origin: City,
  destination: City,
  date: string, // YYYY-MM-DD
): Promise<ModeResult> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const [originId, destinationId] = await Promise.all([
    resolvePlace(origin, "bus"),
    resolvePlace(destination, "bus"),
  ]);
  if (originId === null || destinationId === null) return { status: "unavailable" };

  const raw = await callMcpJson("mrbilit", "mb_search_buses", {
    origin: originId,
    destination: destinationId,
    date,
    sort: "cheapest",
    limit: 30,
  });
  const { buses } = BusSearchSchema.parse(raw);

  const options: TripOption[] = buses.map((b) => ({
    id: `mrbilit-bus-${b.bus_id}`,
    mode: "bus",
    provider: b.company,
    originLabel: b.from,
    destinationLabel: b.to,
    departureAt: b.departure,
    arrivalAt: b.arrival ?? null,
    priceToman: b.price_toman && b.price_toman > 0 ? b.price_toman : null,
    priceBasis: "per-seat",
    seatsLeft: b.seats_left ?? null,
    tags: [...(b.vip ? ["VIP"] : []), ...(b.features ?? [])],
  }));

  // Stamped inside the cached function, so it is the real fetch time, not the render time.
  const fetchedAt = new Date().toISOString();
  return options.length > 0 ? { status: "ok", options, fetchedAt } : { status: "unavailable" };
}