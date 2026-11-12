import { readFile, writeFile } from "node:fs/promises";

const source = JSON.parse(await readFile("src/data/iran-cities.json", "utf8"));

const cities = source
  .filter((city) => !/\d$/.test(city.name)) // for duplicate records
  .map(({ id, name, province_id }) => ({ id, name, provinceId: province_id }));

await writeFile("src/data/cities.generated.json", JSON.stringify(cities, null, 2));
console.log(`${cities.length} cities written, ${source.length - cities.length} skipped`);