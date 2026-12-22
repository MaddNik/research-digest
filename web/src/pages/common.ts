/** Shared by the page components: their props and the small date and keyword helpers of the header copy. */
import type { SideRow } from '../components/SidePanel';
import { daysBetween, fmtDay } from '../lib/dates';
import { nextDeadline } from '../lib/entries';
import { eventHref } from '../routes';
import type { Conference, SiteIndex, TagStat } from '../lib/types';

export interface PageProps {
  data: SiteIndex;
  /** Route parameters, such as the reader's `slug`. */
  params?: Record<string, string>;
}

/** "11 Dec 2026" (the date's own year; the mockup wrote a fixed 2026). */
export const dayYear = (iso: string) => fmtDay(iso) + ' ' + iso.slice(0, 4);

/**
 * Not over by `today`: its last day (its start when there is no end) is today or later. Events whose dates are to
 * be announced count by their start (the first of their month), so they are in the upcoming counts.
 */
export const isUpcoming = (c: Conference, today: string) => (c.end || c.start) >= today;

/**
 * Side panel rows of the next conferences (Home "NEXT CONFERENCES"): events not yet
 * over, soonest first. An event already running (from its first day) shows 0 and NOW, with its last day in
 * the sub line. Events whose dates are to be announced are left out, since their day count would be a guess.
 */
export function nextConferenceRows(confs: Conference[], today: string, color: string): SideRow[] {
  return confs
    .filter((c) => !c.tba && isUpcoming(c, today))
    .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0))
    .slice(0, 3)
    .map((c) => {
      const main = c.name.split(':')[0];
      const href = eventHref('c:' + c.name);
      return c.start <= today
        ? { big: 0, unit: 'NOW', color, main, href, sub: c.location + ' / until ' + dayYear(c.end || c.start) }
        : { big: daysBetween(today, c.start), unit: 'DAYS', color, main, href, sub: c.location + ' / ' + dayYear(c.start) };
    });
}

/** Side panel rows of the next paper deadlines, soonest first; `search` as in `eventHref`. */
export function nextDeadlineRows(confs: Conference[], today: string, color: string, search: string): SideRow[] {
  return confs
    .flatMap((c) => {
      const due = nextDeadline(c, today);
      return due ? [{ c, due }] : [];
    })
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
    .slice(0, 3)
    .map(({ c, due }) => ({ big: daysBetween(today, due), unit: 'DAYS', color, main: c.name.split(':')[0], href: eventHref('c:' + c.name, search), sub: 'paper deadline ' + dayYear(due) }));
}

/** First run date, or '' when there are no runs. */
export const firstRun = (data: SiteIndex) => data.runs[0]?.date ?? '';

/** Tag stats by tag. */
export const tagIndex = (tags: TagStat[]) => new Map(tags.map((t) => [t.tag, t]));

/** Tag to tag_names.yml label, rebuilt from the index (labels differ from the tag only when named). */
export const tagNames = (tags: TagStat[]) => Object.fromEntries(tags.filter((t) => t.label !== t.tag).map((t) => [t.tag, t.label]));
