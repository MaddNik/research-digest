/**
 * Date helpers on YYYY-MM-DD strings, all in UTC so the result never depends on the browser's time zone.
 * The exception is `todayIso`, which is the browser's local calendar day by design.
 */

export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const DAY_MS = 864e5;

/** Milliseconds since the epoch at UTC midnight of `iso`. */
export function isoMs(iso: string): number {
  return Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
}

/** True for a real calendar date written YYYY-MM-DD (not '2027-02-30'). */
export function isRealDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const ms = isoMs(s);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === s;
}

/** `iso` moved by `n` days (negative moves back). */
export function shiftDays(iso: string, n: number): string {
  return new Date(isoMs(iso) + n * DAY_MS).toISOString().slice(0, 10);
}

/** `iso` when it is a Friday, else the next one. */
export const fridayFrom = (iso: string) => shiftDays(iso, (12 - new Date(isoMs(iso)).getUTCDay()) % 7);

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((isoMs(to) - isoMs(from)) / DAY_MS);
}

/**
 * Today in the browser's own calendar, YYYY-MM-DD. The one place the app reads the clock: the shell
 * calls it and passes the value down; components and the list engine never read the clock themselves.
 */
export function todayIso(now: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate());
}

/** "11 Dec". */
export function fmtDay(iso: string): string {
  return +iso.slice(8, 10) + ' ' + MON[+iso.slice(5, 7) - 1];
}

/** "2026-10" to "October 2026"; any other key unchanged. */
export function monthLabel(key: string): string {
  return key.length === 7 ? MONTHS[+key.slice(5, 7) - 1] + ' ' + key.slice(0, 4) : key;
}
