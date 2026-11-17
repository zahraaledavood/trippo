import cities from "@/data/cities.generated.json";
import { normalizeFa } from "@/lib/text/normalize-fa";
import type { City } from "@/features/types/city";

const cityList: City[] = cities;

// [name, provinceId]. The order here is the order users see.
const POPULAR_CITY_KEYS = [
  ["تهران", 123],
  ["مشهد", 109],
  ["اصفهان", 110],
  ["شیراز", 107],
  ["تبریز", 103],
  ["کیش", 122],
  ["اهواز", 106],
  ["رشت", 101],
  ["رامسر", 102],
  ["یزد", 121],
  ["کرمانشاه", 105],
  ["بندرعباس", 122],
] as const;

export const POPULAR_CITIES: City[] = POPULAR_CITY_KEYS.flatMap(
  ([name, provinceId]) => {
    const key = normalizeFa(name);
    const city = cityList.find(
      (c) => c.provinceId === provinceId && normalizeFa(c.name) === key,
    );
    if (!city && process.env.NODE_ENV !== "production") {
      console.warn(`[popular-cities] not found: ${name} (province ${provinceId})`);
    }
    return city ? [city] : [];
  },
);