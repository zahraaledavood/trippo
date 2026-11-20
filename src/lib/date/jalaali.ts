import { jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";

export type JalaliDate = { year: number; month: number; day: number };

const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n: number) => String(n).padStart(2, "0");

function isoToUtc(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function utcToIso(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function isValidIsoDate(value: string): boolean {
  return ISO_PATTERN.test(value) && utcToIso(isoToUtc(value)) === value;
}

export function addDays(iso: string, days: number): string {
  const date = isoToUtc(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return utcToIso(date);
}

export function isoToJalali(iso: string): JalaliDate {
  const [y, m, d] = iso.split("-").map(Number);
  const { jy, jm, jd } = toJalaali(y, m, d);
  return { year: jy, month: jm, day: jd };
}

export function jalaliToIso({ year, month, day }: JalaliDate): string {
  const { gy, gm, gd } = toGregorian(year, month, day);
  return `${gy}-${pad(gm)}-${pad(gd)}`;
}

export function daysInJalaliMonth(year: number, month: number): number {
  return jalaaliMonthLength(year, month);
}

/** 0 = Saturday ... 6 = Friday. The Persian week starts on Saturday. */
export function jalaliWeekday(iso: string): number {
  return (isoToUtc(iso).getUTCDay() + 1) % 7;
}

/** Today in Tehran as YYYY-MM-DD. Call it at request time or in an effect, not at module level. */
export function tehranTodayIso(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(now);
}

export function formatJalali(
  iso: string,
  locale: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" },
): string {
  return new Intl.DateTimeFormat(`${locale}-u-ca-persian`, {
    ...options,
    timeZone: "UTC",
  }).format(isoToUtc(iso));
}
/** Whole days from `from` to `to` (both ISO dates). Negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((isoToUtc(to).getTime() - isoToUtc(from).getTime()) / 86_400_000);
}
