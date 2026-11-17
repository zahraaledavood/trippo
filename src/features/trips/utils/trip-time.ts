/** Both strings are local Iran time without a timezone. Same zone, so the difference is exact. */
export function getDurationMinutes(
  departureAt: string,
  arrivalAt: string | null,
): number | null {
  if (!arrivalAt) return null;
  const diff = Date.parse(`${arrivalAt}Z`) - Date.parse(`${departureAt}Z`);
  return Number.isFinite(diff) && diff > 0 ? diff / 60_000 : null;
}

/** "2026-11-13T08:45:00" → "۰۸:۴۵" (digits follow the locale). */
export function formatClock(iso: string, locale: string): string {
  const [hours, minutes] = iso.slice(11, 16).split(":").map(Number);
  const format = new Intl.NumberFormat(locale, {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  return `${format.format(hours)}:${format.format(minutes)}`;
}