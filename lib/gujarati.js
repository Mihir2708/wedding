/**
 * gujarati.js: Gujarati numerals, dates and times.
 *
 * Names are written out here rather than taken from Intl, because server and
 * browser locale data can differ and would cause hydration mismatches.
 */

const DIGITS = "૦૧૨૩૪૫૬૭૮૯";

const MONTHS = [
  "જાન્યુઆરી",
  "ફેબ્રુઆરી",
  "માર્ચ",
  "એપ્રિલ",
  "મે",
  "જૂન",
  "જુલાઈ",
  "ઑગસ્ટ",
  "સપ્ટેમ્બર",
  "ઑક્ટોબર",
  "નવેમ્બર",
  "ડિસેમ્બર",
];

const WEEKDAYS = [
  "રવિવાર",
  "સોમવાર",
  "મંગળવાર",
  "બુધવાર",
  "ગુરુવાર",
  "શુક્રવાર",
  "શનિવાર",
];

/** 2027 → "૨૦૨૭". Use `pad` for fixed-width values such as countdown digits. */
export function toGujaratiDigits(value, pad = 0) {
  return String(value)
    .padStart(pad, "0")
    .replace(/\d/g, (digit) => DIGITS[digit]);
}

/** Parses "YYYY-MM-DD", returning null for missing or impossible dates. */
function parseDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const isReal =
    date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return isReal ? { year, month, day, weekday: date.getUTCDay() } : null;
}

/** Parses 24-hour "HH:MM", returning null for missing or impossible times. */
function parseTime(time) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time ?? "");
  return match ? { hour: Number(match[1]), minute: Number(match[2]) } : null;
}

/** Formats a date as weekday, day, month and year; `fallback` when not set. */
export function formatGujaratiDate(iso, fallback = "") {
  const date = parseDate(iso);
  if (!date) return fallback;
  return `${WEEKDAYS[date.weekday]}, ${toGujaratiDigits(date.day)} ${
    MONTHS[date.month - 1]
  } ${toGujaratiDigits(date.year)}`;
}

function partOfDay(hour) {
  if (hour >= 4 && hour < 12) return "સવારે";
  if (hour >= 12 && hour < 16) return "બપોરે";
  if (hour >= 16 && hour < 20) return "સાંજે";
  return "રાત્રે";
}

/** "19:30" → "સાંજે ૭:૩૦ વાગ્યે"; `fallback` when not set. */
export function formatGujaratiTime(time, fallback = "") {
  const parsed = parseTime(time);
  if (!parsed) return fallback;
  const hour = toGujaratiDigits(parsed.hour % 12 || 12);
  const minute = parsed.minute ? `:${toGujaratiDigits(parsed.minute, 2)}` : "";
  return `${partOfDay(parsed.hour)} ${hour}${minute} વાગ્યે`;
}

/** Epoch milliseconds of an Indian-time moment, or null when not set. */
export function toIndianTimestamp(iso, time) {
  if (!parseDate(iso)) return null;
  const clock = parseTime(time) ? time : "00:00";
  return Date.parse(`${iso}T${clock}:00+05:30`);
}
