// Generates the PWA icons in public/icons from the Trippo mark (same as the site header:
// ink tile, brand-yellow map pin). Run with `npm run build:icons` after changing the mark.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const INK = "#1e2430";
const BRAND = "#f6b93b";

// Lucide "map-pin", 24×24 viewBox.
const PIN = `
  <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
  <circle cx="12" cy="10" r="3"/>`;

/** `pinScale` is the pin's share of the tile. Maskable icons need a smaller one (safe zone). */
function svg({ rounded, pinScale }) {
  const size = 512;
  const pin = size * pinScale;
  const offset = (size - pin) / 2;
  const radius = rounded ? 112 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="${INK}"/>
  <g transform="translate(${offset} ${offset}) scale(${pin / 24})" fill="none" stroke="${BRAND}"
     stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${PIN}</g>
</svg>`;
}

const OUT = "public/icons";
await mkdir(OUT, { recursive: true });

const jobs = [
  { file: "icon-192.png", size: 192, rounded: true, pinScale: 0.6 },
  { file: "icon-512.png", size: 512, rounded: true, pinScale: 0.6 },
  { file: "maskable-512.png", size: 512, rounded: false, pinScale: 0.45 },
  { file: "apple-touch-icon.png", size: 180, rounded: false, pinScale: 0.55 },
];

for (const { file, size, ...shape } of jobs) {
  await sharp(Buffer.from(svg(shape))).resize(size, size).png().toFile(`${OUT}/${file}`);
  console.log(`wrote ${OUT}/${file}`);
}
