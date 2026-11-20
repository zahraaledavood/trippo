import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Trippo | برآورد هزینه سفر",
    short_name: "Trippo",
    description: "هزینه کل سفرت رو قبل از حرکت حساب کن. Estimate your full trip cost before you book.",
    lang: routing.defaultLocale,
    dir: "rtl",
    start_url: `/${routing.defaultLocale}`,
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#f6b93b",
    categories: ["travel", "finance"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
