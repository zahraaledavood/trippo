import cities from "@/data/cities.generated.json";
import { CITY_ALIASES } from "@/data/city-aliases";
import type { City } from "@/features/types/city";
import { normalizeFa } from "@/lib/text/normalize-fa";

const MAX_RESULTS = 8;

const cityList: City[] = cities;

type Entry = { city: City; keys: string[]; rank: number };

// Generated when module loads, not for every letter typed
const entries: Entry[] = cityList.map((city) => {
  const nameKey = normalizeFa(city.name);
  const aliasKeys = (CITY_ALIASES[city.id] ?? []).map(normalizeFa);
  return { city, keys: [nameKey, ...aliasKeys], rank: nameKey.length };
});

export function searchCities(query: string): City[] {
  const q = normalizeFa(query);
  if (!q) return [];

  const exact: Entry[] = [];
  const prefix: Entry[] = [];
  const partial: Entry[] = [];

  for (const entry of entries) {
    if (entry.keys.includes(q)) exact.push(entry);
    else if (entry.keys.some((key) => key.startsWith(q))) prefix.push(entry);
    else if (entry.keys.some((key) => key.includes(q))) partial.push(entry);
  }

  const byRank = (a: Entry, b: Entry) => a.rank - b.rank;

  return [...exact, ...prefix.sort(byRank), ...partial.sort(byRank)]
    .slice(0, MAX_RESULTS)
    .map((entry) => entry.city);

}

const cityById = new Map(cityList.map((city) => [city.id, city]));

export function getCityById(id: number): City | undefined {
  return cityById.get(id);
}