/** Shared by the page components: their props and the small date and keyword helpers of the header copy. */
import { fmtDay } from '../lib/dates';
import type { SiteIndex, TagStat } from '../lib/types';

export interface PageProps {
  data: SiteIndex;
}

/** "11 Dec 2026" (the date's own year; the mockup wrote a fixed 2026). */
export const dayYear = (iso: string) => fmtDay(iso) + ' ' + iso.slice(0, 4);

/** First run date, or '' when there are no runs. */
export const firstRun = (data: SiteIndex) => data.runs[0]?.date ?? '';

/** Tag stats by tag. */
export const tagIndex = (tags: TagStat[]) => new Map(tags.map((t) => [t.tag, t]));

/** Tag to tag_names.yml label, rebuilt from the index (labels differ from the tag only when named). */
export const tagNames = (tags: TagStat[]) => Object.fromEntries(tags.filter((t) => t.label !== t.tag).map((t) => [t.tag, t.label]));
