import "server-only";
import { searchStays as searchAlibabaStays } from "@/mcp/alibaba/travel";
import { JABAMA_GUESTHOUSE_TYPES, JABAMA_VILLA_TYPES, searchJabama, searchOtaghak } from "@/mcp/stays";
import type { PriceProvider } from "@/features/estimate/server/provider";
import type { Quote } from "@/features/estimate/types";
import { addDays } from "@/lib/date/jalaali";
import { PROVIDER_LINKS } from "./links";

const base = { kind: "live" as const, basis: "per-unit-night" as const };

/** Live Jabama prices: villas, cottages and guesthouses. */
export const jabamaProvider: PriceProvider = {
  id: "jabama",
  supports: ["stay:villa", "stay:guesthouse"],
  async getQuotes(option, { query, destination }) {
    if (query.nights <= 0) return [];
    const checkIn = query.startDate;
    const checkOut = addDays(checkIn, query.nights);
    const types = option === "stay:villa" ? JABAMA_VILLA_TYPES : JABAMA_GUESTHOUSE_TYPES;

    try {
      const r = await searchJabama(destination, checkIn, checkOut, query.travelers, types);
      if (!r) return [];

      return r.items.flatMap((stay): Quote[] => {
        if (!stay.total_price) return [];
        const unitPriceToman = query.nights > 0 ? Math.round(stay.total_price / query.nights) : stay.total_price;
        const typeLabel =
          stay.type === "villa"
            ? "ویلا"
            : stay.type === "cottage"
              ? "کلبه"
              : stay.type === "suite"
                ? "سوئیت"
                : stay.type === "apartment"
                  ? "آپارتمان"
                  : (stay.type ?? "اقامتگاه");
        const details = [
          typeLabel,
          stay.max_guests ? `ظرفیت تا ${stay.max_guests} نفر` : "",
        ].filter(Boolean);

        return [
          {
            ...base,
            id: `jabama-${stay.code}`,
            option,
            provider: "Jabama",
            title: stay.title ?? `${typeLabel} در ${destination.name}`,
            details,
            departureAt: null,
            arrivalAt: null,
            unitPriceToman,
            unitCapacity: stay.max_guests ?? 4,
            fetchedAt: r.fetchedAt,
            url: stay.url ?? PROVIDER_LINKS.jabamaVilla,
          },
        ];
      });
    } catch (err) {
      console.error("[stays:jabama]", err);
      return [];
    }
  },
};

/** Live Otaghak prices: holiday homes, villas and suites. */
export const otaghakProvider: PriceProvider = {
  id: "otaghak",
  supports: ["stay:villa", "stay:guesthouse"],
  async getQuotes(option, { query, destination }) {
    if (query.nights <= 0) return [];
    const checkIn = query.startDate;
    const checkOut = addDays(checkIn, query.nights);

    try {
      const r = await searchOtaghak(destination, checkIn, checkOut, query.travelers);
      if (!r) return [];

      const isVilla = (type?: string | null) => !type || /villa|cottage|ویلا|کلبه/i.test(type);
      const isGuesthouse = (type?: string | null) =>
        !!type && /suite|apartment|ecotourism|traditional|hostel|سوئیت|آپارتمان|بوم‌گردی|اقامتگاه/i.test(type);

      const filtered = r.items.filter((room) =>
        option === "stay:villa" ? isVilla(room.type) : isGuesthouse(room.type),
      );

      return filtered.flatMap((room): Quote[] => {
        if (!room.stay_total) return [];
        const unitPriceToman = query.nights > 0 ? Math.round(room.stay_total / query.nights) : room.stay_total;
        const typeLabel =
          room.type === "villa"
            ? "ویلا"
            : room.type === "cottage"
              ? "کلبه"
              : room.type === "suite"
                ? "سوئیت"
                : room.type === "apartment"
                  ? "آپارتمان"
                  : (room.type ?? "اقامتگاه");
        const details = [
          typeLabel,
          room.bedrooms !== null && room.bedrooms !== undefined
            ? room.bedrooms > 0
              ? `${room.bedrooms} خوابه`
              : "بدون خواب (سوئیت)"
            : "",
          room.max_guests ? `ظرفیت تا ${room.max_guests} نفر` : "",
        ].filter(Boolean);

        return [
          {
            ...base,
            id: `otaghak-${room.id}`,
            option,
            provider: "Otaghak",
            title: room.name ?? `${typeLabel} در ${destination.name}`,
            details,
            departureAt: null,
            arrivalAt: null,
            unitPriceToman,
            unitCapacity: room.max_guests ?? 4,
            fetchedAt: r.fetchedAt,
            url: room.url ?? PROVIDER_LINKS.otaghakVilla,
          },
        ];
      });
    } catch (err) {
      console.error("[stays:otaghak]", err);
      return [];
    }
  },
};

/** Live Alibaba prices for holiday homes and villas. */
export const alibabaStaysProvider: PriceProvider = {
  id: "alibaba-stays",
  supports: ["stay:villa"],
  async getQuotes(option, { query, destination }) {
    if (query.nights <= 0) return [];
    try {
      const r = await searchAlibabaStays(destination, query.startDate, query.nights, query.travelers);
      if (!r) return [];

      return r.items.flatMap((stay): Quote[] => {
        const unitPriceToman =
          stay.price_per_night_toman ??
          (stay.price_total_toman && query.nights > 0
            ? Math.round(stay.price_total_toman / query.nights)
            : stay.price_total_toman);
        if (!unitPriceToman) return [];

        const typeLabel = stay.type ?? "ویلا";
        const details = [
          typeLabel,
          stay.bedrooms !== null && stay.bedrooms !== undefined
            ? stay.bedrooms > 0
              ? `${stay.bedrooms} خوابه`
              : "بدون خواب"
            : "",
          stay.guests ? `ظرفیت تا ${stay.guests} نفر` : "",
        ].filter(Boolean);

        return [
          {
            ...base,
            id: `alibaba-stay-${stay.id}`,
            option,
            provider: "Alibaba",
            title: stay.name ?? `${typeLabel} در ${destination.name}`,
            details,
            departureAt: null,
            arrivalAt: null,
            unitPriceToman,
            unitCapacity: stay.guests ?? 4,
            fetchedAt: r.fetchedAt,
            url: stay.url ?? PROVIDER_LINKS.alibabaStay,
          },
        ];
      });
    } catch (err) {
      console.error("[stays:alibaba]", err);
      return [];
    }
  },
};

export const staysProviders: PriceProvider[] = [jabamaProvider, otaghakProvider, alibabaStaysProvider];
