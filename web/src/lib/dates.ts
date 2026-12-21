/** Date helpers on YYYY-MM-DD strings, all in UTC so the result never depends on the browser's time zone. */

export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const DAY_MS = 864e5;

/** Milliseconds since the epoch at UTC midnight of `iso`. */
export function isoMs(iso: string): number {
  return Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
}

/** `iso` moved by `n` days (negative moves back). */
export function shiftDays(iso: string, n: number): string {
  return new Date(isoMs(iso) + n * DAY_MS).toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((isoMs(to) - isoMs(from)) / DAY_MS);
}

/** "11 Dec". */
export function fmtDay(iso: string): string {
  return +iso.slice(8, 10) + ' ' + MON[+iso.slice(5, 7) - 1];
}

/** "2026-10" to "October 2026"; any other key unchanged. */
export function monthLabel(key: string): string {
  return key.length === 7 ? MONTHS[+key.slice(5, 7) - 1] + ' ' + key.slice(0, 4) : key;
}
