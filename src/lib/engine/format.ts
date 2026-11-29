import { parseISODate, type ISODate } from "./dates";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Indian digit grouping: ₹45,000, ₹1,20,000, ₹1,00,00,000. */
export function formatRupees(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const digits = String(Math.abs(Math.trunc(amount)));
  if (digits.length <= 3) return `${sign}₹${digits}`;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${sign}₹${rest},${lastThree}`;
}

/**
 * Whole paise to display: ₹500.37, ₹640 (no ".00"), ₹1,20,000.50, -₹151.
 * Non-integer input is rounded to the nearest paisa first.
 */
export function formatPaise(paise: number): string {
  const whole = Math.round(paise);
  const sign = whole < 0 ? "-" : "";
  const abs = Math.abs(whole);
  const rupees = formatRupees(Math.floor(abs / 100));
  const rest = abs % 100;
  const tail = rest === 0 ? "" : `.${String(rest).padStart(2, "0")}`;
  return `${sign}${rupees}${tail}`;
}

/**
 * Whole rupees rounded down, for the big Safe to spend number (₹640.25 shows ₹640).
 * Negative input gives 0. Non-integer input is rounded to the nearest paisa first.
 */
export function floorToRupees(paise: number): number {
  const whole = Math.round(paise);
  if (whole <= 0) return 0;
  return Math.floor(whole / 100);
}

/** "1 Dec", or "15 Feb 2027" when the year differs from `relativeTo`'s year. */
export function formatDate(date: ISODate, relativeTo?: ISODate): string {
  const p = parseISODate(date);
  if (!p) return date;
  const base = `${p.day} ${MONTHS[p.month - 1]}`;
  const sameYear = relativeTo !== undefined && parseISODate(relativeTo)?.year === p.year;
  return sameYear ? base : `${base} ${p.year}`;
}
