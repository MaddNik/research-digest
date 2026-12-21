/**
 * One conference as an iCalendar (RFC 5545) file: an all-day VEVENT with an exclusive end, CRLF line
 * endings, lines folded at 75 octets, TEXT values escaped. Events whose dates are to be announced have no
 * calendar entry. No clock: DTSTAMP is the `stamp` day (the shell's today) at 00:00 UTC.
 */
import { shiftDays } from './dates';
import type { Conference } from './types';

const enc = new TextEncoder();

/** RFC 5545 3.3.11: backslash first, then semicolon, comma and line breaks. */
export function icsText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n');
}

/** RFC 5545 3.1: lines longer than 75 octets continue on the next line after CRLF and one space; characters are never split. */
export function foldLine(line: string): string {
  const out: string[] = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    // The first line holds 75 octets; continuation lines 74 after their leading space.
    if (bytes + n > (out.length ? 74 : 75)) {
      out.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}

const compact = (iso: string) => iso.replace(/-/g, '');
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Short name of a conference: the part before the first colon. */
export const shortName = (c: Pick<Conference, 'name'>) => c.name.split(':')[0].trim();

/** `<short name>.ics`, with characters file systems refuse replaced by '-'. */
export const icsFileName = (c: Pick<Conference, 'name'>) => shortName(c).replace(/[\\/:*?"<>|]/g, '-') + '.ics';

/** The .ics text of `c`; `stamp` (YYYY-MM-DD) is the DTSTAMP day. Throws for an event without fixed dates. */
export function toIcs(c: Conference, stamp: string): string {
  if (c.tba || !c.end) throw new Error('No calendar entry for ' + c.name + ': its dates are to be announced');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//research-digest//Conferences//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:' + slug(c.name) + '-' + compact(c.start) + '@maddnik.github.io',
    'DTSTAMP:' + compact(stamp) + 'T000000Z',
    'DTSTART;VALUE=DATE:' + compact(c.start),
    'DTEND;VALUE=DATE:' + compact(shiftDays(c.end, 1)),
    'SUMMARY:' + icsText(c.name),
    'LOCATION:' + icsText(c.location),
    ...(c.url ? ['URL:' + c.url] : []),
    'DESCRIPTION:' + icsText(c.about),
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

/** Saves `c` as `<short name>.ics` through a Blob link. */
export function downloadIcs(c: Conference, stamp: string): void {
  const url = URL.createObjectURL(new Blob([toIcs(c, stamp)], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = icsFileName(c);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
