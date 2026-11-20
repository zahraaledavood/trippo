import "server-only";
import { searchBuses } from "@/mcp/mrbilit/buses";
import { searchFlights, searchHotels, searchTaxis, searchTrains } from "@/mcp/mrbilit/travel";
import type { PriceProvider } from "@/features/estimate/server/provider";
import type { Quote } from "@/features/estimate/types";
import { addDays } from "@/lib/date/jalaali";
import { PROVIDER_LINKS } from "./links";

const base = { provider: "MrBilit", kind: "live" as const, details: [] as string[] };

/** Live MrBilit prices: buses, flights, trains, intercity taxis and hotels. */
export const mrbilitProvider: PriceProvider = {
  id: "mrbilit",
  supports: ["transport:bus", "transport:flight", "transport:train", "transport:taxi", "stay:hotel"],
  async getQuotes(option, { query, origin, destination }) {
    const date = query.startDate;
    switch (option) {
      case "transport:bus": {
        const r = await searchBuses(origin, destination, date);
        if (r.status !== "ok") return [];
        return r.options.flatMap((b): Quote[] =>
          b.priceToman === null
            ? []
            : [{ ...base, id: b.id, option, title: b.provider, details: b.tags, departureAt: b.departureAt,
                arrivalAt: b.arrivalAt, unitPriceToman: b.priceToman, basis: "per-person-leg",
                fetchedAt: r.fetchedAt, url: PROVIDER_LINKS.mrbilitBus }],
        );
      }
      case "transport:flight": {
        const r = await searchFlights(origin, destination, date, query.travelers);
        if (!r) return [];
        return r.items.flatMap((f): Quote[] => {
          const first = f.segments[0];
          const last = f.segments[f.segments.length - 1];
          if (!f.price_toman || !first) return [];
          return [{ ...base, id: `mrbilit-flight-${f.flight_id}`, option,
            title: first.airline ?? first.flights?.[0] ?? "MrBilit",
            details: [...(first.flights ?? []), ...(f.charter ? ["charter"] : [])],
            departureAt: first.departure ?? null, arrivalAt: last?.arrival ?? null,
            unitPriceToman: f.price_toman, basis: "per-person-leg", fetchedAt: r.fetchedAt,
            url: PROVIDER_LINKS.mrbilitFlight }];
        });
      }
      case "transport:train": {
        const r = await searchTrains(origin, destination, date);
        if (!r) return [];
        return r.items.flatMap((t, i): Quote[] => {
          const cls = t.classes.find((c) => c.bookable && c.price_toman);
          if (!cls?.price_toman) return [];
          return [{ ...base, id: `mrbilit-train-${t.train_number ?? i}-${cls.class_id ?? ""}`, option,
            title: t.company ?? "MrBilit", details: [cls.wagon ?? "", String(t.train_number ?? "")].filter(Boolean),
            departureAt: t.departure ?? null, arrivalAt: t.arrival ?? null, unitPriceToman: cls.price_toman,
            basis: "per-person-leg", fetchedAt: r.fetchedAt, url: PROVIDER_LINKS.mrbilitTrain }];
        });
      }
      case "transport:taxi": {
        const r = await searchTaxis(origin, destination, date);
        if (!r) return [];
        return r.items.flatMap((o): Quote[] =>
          !o.price_toman
            ? []
            : [{ ...base, id: `mrbilit-taxi-${o.offer_id}`, option, title: o.class ?? "MrBilit",
                details: o.cars ? [o.cars] : [], departureAt: o.pickup ?? null, arrivalAt: null,
                unitPriceToman: o.price_toman, basis: "per-vehicle-leg", unitCapacity: o.max_passengers ?? 3,
                fetchedAt: r.fetchedAt, url: PROVIDER_LINKS.mrbilitTaxi }],
        );
      }
      case "stay:hotel": {
        const r = await searchHotels(destination, date, addDays(date, query.nights));
        if (!r) return [];
        return r.items.flatMap((h): Quote[] =>
          !h.per_night_toman
            ? []
            : [{ ...base, id: `mrbilit-hotel-${h.id}`, option, title: h.name ?? "MrBilit",
                details: [h.stars ? `${h.stars}★` : "", h.meals ?? ""].filter(Boolean),
                departureAt: null, arrivalAt: null, unitPriceToman: h.per_night_toman, basis: "per-unit-night",
                unitCapacity: h.cheapest_room_sleeps ?? 2, fetchedAt: r.fetchedAt, url: PROVIDER_LINKS.mrbilitHotel }],
        );
      }
      default:
        return [];
    }
  },
};
