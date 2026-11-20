import type { CostRange } from "@/features/estimate/types";

export function moneyFormatter(locale: string) {
  const number = new Intl.NumberFormat(locale);
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const joiner = locale === "fa" ? " تا " : " – ";
  return {
    one: (n: number) => number.format(n),
    /** "1,200" or "1,200 – 3,400". The caller adds the currency word. */
    range: (r: CostRange) =>
      r.min === r.max ? number.format(r.min) : `${number.format(r.min)}${joiner}${number.format(r.max)}`,
    /** "3.8M – 5M" style, for tab labels where space is tight. */
    compactRange: (r: CostRange) => {
      if (r.min === r.max) return compact.format(r.min);
      // "8.6M – 9.8M" reads as "8.6 – 9.8M": say the unit once when both ends share it.
      const unitOf = (n: number) =>
        compact
          .formatToParts(n)
          .filter((p) => p.type === "compact")
          .map((p) => p.value)
          .join("");
      const min =
        unitOf(r.min) && unitOf(r.min) === unitOf(r.max)
          ? compact
              .formatToParts(r.min)
              .filter((p) => p.type !== "compact")
              .map((p) => p.value)
              .join("")
              .trim()
          : compact.format(r.min);
      return `${min}${joiner}${compact.format(r.max)}`;
    },
  };
}

/** Clock time in Tehran for an ISO timestamp, e.g. "۱۴:۰۵". */
export function formatFetchTime(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: "Asia/Tehran",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}
