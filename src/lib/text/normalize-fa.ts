const CHAR_MAP: Record<string, string> = {
  "\u064A": "\u06CC", // ي → ی
  "\u0649": "\u06CC", // ى → ی
  "\u0643": "\u06A9", // ك → ک
  "\u0622": "\u0627", // آ → ا
  "\u0623": "\u0627", // أ → ا
  "\u0625": "\u0627", // إ → ا
};

const CHAR_PATTERN = /[\u064A\u0649\u0643\u0622\u0623\u0625]/g;
const MARKS_PATTERN = /[\u064B-\u065F\u0670\u0640]/g; // اعراب و کشیده
const SEPARATORS_PATTERN = /[\s\u200B-\u200F\u2060\-]+/g; // فاصله، نیم‌فاصله، خط تیره

export function normalizeFa(input: string): string {
  return input
    .normalize("NFKC")
    .replace(CHAR_PATTERN, (char) => CHAR_MAP[char] ?? char)
    .replace(MARKS_PATTERN, "")
    .replace(SEPARATORS_PATTERN, "")
    .toLowerCase();
}