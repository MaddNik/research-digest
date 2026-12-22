/**
 * Entry builders: every list page shows the same row, built here from one data item.
 * Ported from the mockup's paperEntry ... tagEntry (scratchpad/template_main.html), without
 * icons or click handlers. Ids follow the old site's `rt_lists` bookmark keys.
 */
import { MON, daysBetween, fmtDay, monthLabel } from './dates';
import { COLOR, DOMAIN_COLOR, FIELDS, FIELD_COLOR, FIELD_SHORT, PAGE_ACCENT } from './tokens';
import type { Conference, Post, Summary, SummaryGroup, TagStat, TfheResource, Tool } from './types';

export type EntryKind = 'Paper' | 'Conference' | 'Deep Summary' | 'Tool' | 'Resource' | 'Tag';

export interface Entry {
  /** Bookmark id: post url, summary url, tool url, `c:<name>`, `g:<tag>`, resource url or `r:<name>`. */
  id: string;
  kind: EntryKind;
  title: string;
  meta: string;
  desc: string;
  /** Sort and window date (YYYY-MM-DD; a bare year for tools). */
  iso: string;
  /** Last day for events that span days; the window keeps an event that ends inside it. */
  isoEnd?: string;
  color: string;
  /** Values the pills and groups read (field, month, run, tags, type, list, domain, ...). */
  keys: Record<string, string | string[]>;
  /** Search text in normal form (searchText). */
  text: string;
  /** Lower-cased title for A to Z. */
  sortTitle: string;
  /** Field index for the Field sort. */
  fi: number;
  /** Page the row opens: post page, summary page, or external site. */
  url: string;
  /** Upper-case line above the title. */
  kicker: string;
  /** Date column: big line and small line. */
  dateTop: string;
  dateSub: string;
  /** Labelled values under the description (conference deadlines). */
  chips: { k: string; v: string }[];
  /** Tools only: source repository and documentation site, when the tool has them. */
  repo?: string;
  docs?: string;
  /** Extra lines behind "Panel and speakers". */
  more: string[];
  /** Papers only: opened before in this browser. */
  read?: boolean;
  /** Conferences only: the next paper deadline, YYYY-MM-DD, when one is still open. */
  due?: string;
  /** Tags only: papers carrying the tag, recent uses, and recent minus the 4 runs before. */
  n?: number;
  recent?: number;
  rise?: number;
}

const GREY = COLOR.textSecondary;
/** Value of the conference DEADLINE pill. */
export const DUE_OPEN = 'Open';
const TOOL_COLOR = PAGE_ACCENT.tools;
const RESOURCE_COLOR = PAGE_ACCENT.tags;

/**
 * Search normal form, used for entry text and the query alike: lower case, hyphens as spaces, runs of
 * white space as one space, trimmed. `side-channel` and `side channel` match the same rows.
 */
export function searchText(s: string): string {
  return s.toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
}

export const SUMMARY_GROUP_COLOR: Record<SummaryGroup, string> = {
  FHE: FIELD_COLOR.FHE,
  PQC: FIELD_COLOR.PQC,
  'Hardware security': FIELD_COLOR['Hardware Security'],
  Cryptography: FIELD_COLOR.Cryptography,
  Other: GREY,
};

export function paperEntry(p: Post): Entry {
  return {
    id: p.url,
    kind: 'Paper',
    title: p.title,
    meta: p.byline,
    desc: p.desc,
    iso: p.date,
    color: FIELD_COLOR[p.field],
    keys: { field: p.field, month: p.date.slice(0, 7), run: p.date, tags: p.tags, type: 'Paper', list: '' },
    text: searchText(p.title + ' ' + p.tags.join(' ') + ' ' + p.byline),
    sortTitle: p.title.toLowerCase(),
    fi: FIELDS.indexOf(p.field),
    url: p.url,
    kicker: FIELD_SHORT[p.field].toUpperCase(),
    dateTop: fmtDay(p.date),
    dateSub: p.date.slice(0, 4),
    chips: [],
    more: [],
  };
}

/** The first paper deadline not over by `today`. */
export const nextDeadline = (c: Conference, today: string) => c.deadlines.find((d) => d >= today);

/**
 * `today` (YYYY-MM-DD) drives "in N days", "on now" and "ended". An event whose dates are to be announced
 * shows its month ("Jul 2027", "dates TBA") and "<Month year>, exact dates to be announced" in its meta line.
 */
export function confEntry(c: Conference, today: string): Entry {
  const dd = daysBetween(today, c.start);
  const de = daysBetween(today, c.end || c.start);
  const due = nextDeadline(c, today);
  const chips = (
    [
      ['Submission', c.submission],
      ['Early-bird', c.earlybird],
      ['Late', c.late_deadline],
    ] as const
  )
    .filter((x) => x[1])
    .map((x) => ({ k: x[0], v: x[1]! }));
  return {
    id: 'c:' + c.name,
    kind: 'Conference',
    title: c.name,
    meta: c.location + ' / ' + (c.tba ? monthLabel(c.start.slice(0, 7)) + ', exact dates to be announced' : c.dates),
    desc: c.about,
    iso: c.start,
    isoEnd: c.end || c.start,
    color: DOMAIN_COLOR[c.domain] || GREY,
    keys: { domain: c.domain, continent: c.continent, country: c.country, month: c.start.slice(0, 7), due: due ? DUE_OPEN : '' },
    due,
    text: searchText(c.name + ' ' + c.location + ' ' + c.about + ' ' + c.domain + ' ' + c.continent),
    sortTitle: c.name.toLowerCase(),
    fi: 0,
    url: c.url,
    kicker: (c.domain + ' / ' + (c.country || c.continent)).toUpperCase(),
    dateTop: c.tba ? MON[+c.start.slice(5, 7) - 1] + ' ' + c.start.slice(0, 4) : fmtDay(c.start),
    dateSub: de < 0 ? 'ended' : c.tba ? 'dates TBA' : dd <= 0 ? 'on now' : 'in ' + dd + ' days',
    chips,
    more: [...(c.panel ? [c.panel] : []), ...(c.speakers ?? [])],
  };
}

export function sumEntry(s: Summary): Entry {
  return {
    id: s.url,
    kind: 'Deep Summary',
    title: s.title,
    meta: s.publisher,
    desc: s.tags.join(', '),
    iso: s.date,
    color: SUMMARY_GROUP_COLOR[s.group],
    keys: { group: s.group, month: s.date.slice(0, 7), tags: s.tags },
    text: searchText(s.title + ' ' + s.tags.join(' ') + ' ' + s.publisher),
    sortTitle: s.title.toLowerCase(),
    fi: 0,
    url: s.url,
    kicker: ('Deep summary / ' + s.group).toUpperCase(),
    dateTop: fmtDay(s.date),
    dateSub: s.date.slice(0, 4),
    chips: [],
    more: [],
  };
}

export function toolEntry(t: Tool): Entry {
  return {
    id: t.url || 't:' + t.name,
    kind: 'Tool',
    title: t.name,
    meta: t.org + ' / ' + t.license,
    desc: t.summary,
    iso: String(t.year),
    color: TOOL_COLOR,
    keys: { category: t.category },
    text: searchText(t.name + ' ' + t.summary + ' ' + t.org + ' ' + t.category),
    sortTitle: t.name.toLowerCase(),
    fi: 0,
    url: t.url || t.repo,
    kicker: (t.category + ' / ' + t.kind).toUpperCase(),
    dateTop: String(t.year),
    dateSub: 'first release',
    chips: [],
    more: [],
    repo: t.repo || undefined,
    docs: t.url || undefined,
  };
}

export function resEntry(r: TfheResource): Entry {
  return {
    id: r.url || 'r:' + r.name,
    kind: 'Resource',
    title: r.name,
    meta: r.tags.join(', '),
    desc: r.about,
    iso: String(r.year) + '-01-01',
    color: RESOURCE_COLOR,
    keys: { type: 'Resource', tags: r.tags, month: String(r.year) },
    text: searchText(r.name + ' ' + r.about + ' ' + r.tags.join(' ')),
    sortTitle: r.name.toLowerCase(),
    fi: 2,
    url: r.url ?? '',
    kicker: ('Resource / ' + r.kind).toUpperCase(),
    dateTop: String(r.year),
    dateSub: 'resource',
    chips: [],
    more: [],
  };
}

/** Title of a tag: the tag_names.yml label when there is one, else the tag with spaces (the mockup always used the latter). */
export const tagTitle = (t: Pick<TagStat, 'tag' | 'label'>) => (t.label !== t.tag ? t.label : t.tag.replace(/-/g, ' '));

export function tagEntry(t: TagStat): Entry {
  const plain = t.tag.replace(/-/g, ' ');
  const title = tagTitle(t);
  return {
    id: 'g:' + t.tag,
    kind: 'Tag',
    title,
    meta: 'first ' + fmtDay(t.first) + ' / last ' + fmtDay(t.last) + ' / ' + t.recent + ' in the last 4 runs',
    desc: 'Latest: ' + t.latestTitle,
    iso: t.last,
    color: FIELD_COLOR[t.field],
    keys: { field: t.field, letter: t.tag[0].toUpperCase() },
    text: searchText(title === plain ? plain : plain + ' ' + title),
    sortTitle: t.tag,
    fi: FIELDS.indexOf(t.field),
    url: '',
    kicker: t.fields.map((f) => FIELD_SHORT[f.field] + ' ' + f.n).join(' / ').toUpperCase(),
    dateTop: String(t.count),
    dateSub: t.count === 1 ? 'paper' : 'papers',
    chips: [],
    more: [],
    n: t.count,
    recent: t.recent,
    rise: t.recent - t.before,
  };
}
