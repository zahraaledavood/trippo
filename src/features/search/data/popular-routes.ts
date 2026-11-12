import { getCityById } from "@/features/search/utils/search-cities";
import type { City } from "@/features/types/city";

const POPULAR_ROUTE_IDS = [
  [1230001001576, 1070007001309], // تهران ← شیراز
  [1230001001576, 10900016001392], // تهران ← مشهد
  [1230001001576, 1100002001406], // تهران ← اصفهان
  [1230001001576, 1030003001214], // تهران ← تبریز
  [1230001001576, 1220003002193], // تهران ← کیش
] as const;

export const POPULAR_ROUTES: { from: City; to: City }[] =
  POPULAR_ROUTE_IDS.flatMap(([fromId, toId]) => {
    const from = getCityById(fromId);
    const to = getCityById(toId);
    return from && to ? [{ from, to }] : [];
  });