/**
 * Entry builders: every list page shows the same row, built here from one data item.
 * Ported from the mockup's paperEntry ... tagEntry (scratchpad/template_main.html), without
 * icons or click handlers. Ids follow the old site's `rt_lists` bookmark keys.
 */
import { daysBetween, fmtDay } from './dates';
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
  /** Lower-cased search text. */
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
  /** Extra lines behind "Panel and speakers". */
  more: string[];
  /** Tags only: papers carrying the tag, recent uses, and recent minus the 4 runs before. */
  n?: number;
  recent?: number;
  rise?: number;
}

const GREY = COLOR.textSecondary;
const TOOL_COLOR = PAGE_ACCENT.tools;
const RESOURCE_COLOR = PAGE_ACCENT.tags;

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
    text: (p.title + ' ' + p.tags.join(' ') + ' ' + p.byline).toLowerCase().replace(/-/g, ' '),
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

/** `today` (YYYY-MM-DD) drives "in N days", "on now" and "ended". */
export function confEntry(c: Conference, today: string): Entry {
  const dd = daysBetween(today, c.start);
  const de = daysBetween(today, c.end || c.start);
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
    meta: c.location + ' / ' + c.dates,
    desc: c.about,
    iso: c.start,
    isoEnd: c.end || c.start,
    color: DOMAIN_COLOR[c.domain] || GREY,
    keys: { domain: c.domain, continent: c.continent, country: c.country, month: c.start.slice(0, 7) },
    text: (c.name + ' ' + c.location + ' ' + c.about + ' ' + c.domain + ' ' + c.continent).toLowerCase(),
    sortTitle: c.name.toLowerCase(),
    fi: 0,
    url: c.url,
    kicker: (c.domain + ' / ' + (c.country || c.continent)).toUpperCase(),
    dateTop: fmtDay(c.start),
    dateSub: de < 0 ? 'ended' : dd <= 0 ? 'on now' : 'in ' + dd + ' days',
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
    keys: { group: s.group, month: s.date.slice(0, 7) },
    text: (s.title + ' ' + s.tags.join(' ') + ' ' + s.publisher).toLowerCase(),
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
    text: (t.name + ' ' + t.summary + ' ' + t.org + ' ' + t.category).toLowerCase(),
    sortTitle: t.name.toLowerCase(),
    fi: 0,
    url: t.url || t.repo,
    kicker: (t.category + ' / ' + t.kind).toUpperCase(),
    dateTop: String(t.year),
    dateSub: 'first release',
    chips: [],
    more: [],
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
    text: (r.name + ' ' + r.about + ' ' + r.tags.join(' ')).toLowerCase(),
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

/**
 * The mockup's tag row also showed a per-field breakdown, the first use and the latest paper title;
 * TagStat carries none of those, so the kicker names the main field and the description is empty.
 */
export function tagEntry(t: TagStat): Entry {
  const plain = t.tag.replace(/-/g, ' ');
  const title = t.label !== t.tag ? t.label : plain;
  return {
    id: 'g:' + t.tag,
    kind: 'Tag',
    title,
    meta: 'last ' + fmtDay(t.last) + ' / ' + t.recent + ' in the last 4 runs',
    desc: '',
    iso: t.last,
    color: FIELD_COLOR[t.field],
    keys: { field: t.field, letter: t.tag[0].toUpperCase() },
    text: (title === plain ? plain : plain + ' ' + title).toLowerCase(),
    sortTitle: t.tag,
    fi: FIELDS.indexOf(t.field),
    url: '',
    kicker: FIELD_SHORT[t.field].toUpperCase(),
    dateTop: String(t.count),
    dateSub: t.count === 1 ? 'paper' : 'papers',
    chips: [],
    more: [],
    n: t.count,
    recent: t.recent,
    rise: t.recent - t.before,
  };
}
