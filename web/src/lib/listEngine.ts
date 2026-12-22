/**
 * The shared list engine: pills filter, search, date window, sort, group, per-group pager.
 * A pure port of the mockup's list block (scratchpad/template_main.html): no DOM, no hooks, no clock.
 * `today` and the run dates are passed in wherever a default depends on them.
 */
import { fmtDay, monthLabel, shiftDays } from './dates';
import { DUE_OPEN, confEntry, paperEntry, resEntry, searchText, sumEntry, tagEntry, toolEntry, type Entry } from './entries';
import { FIELDS, FIELD_LABEL, FIELD_SHORT, type Field } from './tokens';
import { SUMMARY_GROUPS, type SiteIndex } from './types';

export type ListPage = 'home' | 'topic' | 'FHE' | 'conf' | 'sum' | 'tools' | 'tags' | 'archive' | 'search' | 'saved';

export interface ListQuery {
  /** Raw search text as typed; matched in search normal form (see searchText). */
  q: string;
  /** Pill key to picked value ('All' or '' means no filter). */
  pills: Record<string, string>;
  sort: string;
  group: string;
  /** Date preset key; '' with `from`/`to` set means a custom window. */
  pre: string;
  from: string;
  to: string;
  /** Group key to page index (0-based). */
  pg: Record<string, number>;
  /** Group key to collapsed. */
  shut: Record<string, boolean>;
  dens: 'comfy' | 'compact';
}

export interface PillDef {
  /** Row label, e.g. "FIELD". */
  label: string;
  /** Key in `ListQuery.pills`. */
  key: string;
  /** Entry key the default test and the counts read. */
  entryKey?: string;
  /** Values in display order, 'All' first; derived from the page's unfiltered items. */
  values?: (items: Entry[]) => string[];
  /** Label values with the short field names. */
  fieldLabels?: boolean;
  /** Custom match; default: value in `entry.keys[entryKey]`. */
  test?: (e: Entry, v: string) => boolean;
  /** Filter set from elsewhere (the tags page), shown as an active chip, not as a pill row. */
  hidden?: boolean;
  /** Active chip label for a picked value; `labels` maps tags to their tag_names.yml labels. */
  chip?: (v: string, labels: Record<string, string>) => string;
}

export type PresetSet = 'runs' | 'conf' | 'sum';

export interface ListConfig {
  sorts: { key: string; label: string }[];
  groups: { key: string; label: string }[];
  pillDefs: PillDef[];
  /** The page has a date bar. */
  dated: boolean;
  /** Which presets the date bar offers. */
  presets?: PresetSet;
  /** Rows are filtered by the window (false on tags: that page rebuilds tag stats for the window). */
  windowRows?: boolean;
  /** Rows per group page; 10 when the list is not grouped. */
  per: number;
  /** Show the "Search: ..." chip (not on the search page, where the query is the page). */
  searchChip?: boolean;
  /** No rows until something is typed (search page). */
  needsQuery?: boolean;
  defaults: Partial<ListQuery>;
}

export interface ListGroup {
  /** Raw group value ('' when not grouped); key of `pg` and `shut`. */
  key: string;
  label: string;
  /** This page's rows; empty when the group is shut. */
  rows: Entry[];
  page: number;
  pages: number;
  /** Rows in the group across all pages. */
  count: number;
  shut: boolean;
}

/** Group and page of an entry in a result, else null when the filters leave it out. */
export function locate(r: ListResult, id: string): { key: string; page: number } | null {
  const keyOf = GROUPS[r.group][1];
  const e = r.entries.find((x) => x.id === id);
  if (!e) return null;
  const key = keyOf(e) || '';
  return { key, page: Math.floor(r.entries.filter((x) => (keyOf(x) || '') === key).indexOf(e) / r.per) };
}

export interface PillRow {
  label: string;
  key: string;
  value: string;
  options: { value: string; label: string; n: number }[];
}

export interface Preset {
  key: string;
  label: string;
  from: string;
  to: string;
}

export interface ListWindow {
  /** Preset key, or 'custom'. */
  pre: string;
  from: string;
  to: string;
}

export interface ListResult {
  /** Items on the page before any filter (the mockup's "OF n"). */
  total: number;
  /** Items left after pills, search and window (the mockup's "n OF"). */
  shown: number;
  /** Those items in sort order, across all groups and pages (the conference calendar draws them). */
  entries: Entry[];
  groups: ListGroup[];
  /** Rows per group page (twice the page's rows when the list is not grouped). */
  per: number;
  /** Something other than the page's defaults is picked, so there is something to clear. */
  filtered: boolean;
  /** Chips for filters set outside the pill rows; `clearKey` is 'q' or a pill key. */
  active: { label: string; clearKey: string }[];
  pills: PillRow[];
  sort: string;
  group: string;
  dens: 'comfy' | 'compact';
  window: ListWindow;
  presets: Preset[];
}

/* ---------- sorts and groups (mockup SORTS, GROUPS, glabel) ---------- */

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const byTitle = (a: Entry, b: Entry) => cmp(a.sortTitle, b.sortTitle);
const byNew = (a: Entry, b: Entry) => cmp(b.iso, a.iso) || byTitle(a, b);
const byOld = (a: Entry, b: Entry) => -byNew(a, b);
const byField = (a: Entry, b: Entry) => a.fi - b.fi || byTitle(a, b);
const num = (v: number | undefined) => v ?? 0;

export const SORTS: Record<string, [string, (a: Entry, b: Entry) => number]> = {
  new: ['Newest first', byNew],
  old: ['Oldest first', byOld],
  title: ['A to Z', byTitle],
  field: ['Field', byField],
  date: ['Soonest first', byOld],
  datedesc: ['Latest first', byNew],
  due: ['Deadline', (a, b) => cmp(a.due ?? '9', b.due ?? '9') || byOld(a, b)],
  count: ['Most papers', (a, b) => num(b.n) - num(a.n) || byTitle(a, b)],
  rise: ['Rising', (a, b) => num(b.rise) - num(a.rise) || num(b.n) - num(a.n)],
  recent: ['Recently used', byNew],
};

/** First value of an Entry key (a list key such as tags gives its first item), else ''. */
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export const GROUPS: Record<string, [string, (e: Entry) => string]> = {
  none: ['None', () => ''],
  month: ['Month', (e) => one(e.keys.month)],
  field: ['Field', (e) => one(e.keys.field)],
  run: ['Run', (e) => one(e.keys.run)],
  domain: ['Domain', (e) => one(e.keys.domain)],
  continent: ['Continent', (e) => one(e.keys.continent)],
  country: ['Country', (e) => one(e.keys.country)],
  group: ['Area', (e) => one(e.keys.group)],
  category: ['Category', (e) => one(e.keys.category)],
  type: ['Type', (e) => one(e.keys.type)],
  letter: ['First letter', (e) => one(e.keys.letter)],
  list: ['List', (e) => one(e.keys.list)],
};

export function groupLabel(group: string, key: string): string {
  if (group === 'month') return monthLabel(key);
  if (group === 'field') return FIELD_LABEL[key as Field] || key;
  if (group === 'run') return 'Run of ' + fmtDay(key) + ' ' + key.slice(0, 4);
  return key;
}

/** Continent order of the continent groups and the conference matrix. */
export const CONTINENT_ORDER = ['Asia', 'Europe', 'North America', 'South America', 'Oceania', 'Middle East', 'Africa'];
const FIXED_ORDER: Record<string, (k: string) => number> = {
  field: (k) => FIELDS.indexOf(k as Field),
  continent: (k) => CONTINENT_ORDER.indexOf(k),
  list: (k) => (k === 'Bookmarked' ? 0 : 1),
};
const BY_SIZE = ['domain', 'country', 'category', 'group', 'letter', 'type'];

/* ---------- per-page configuration (mockup DEF and the page chain) ---------- */

const sorts = (...keys: string[]) => keys.map((key) => ({ key, label: SORTS[key][0] }));
const groups = (...keys: string[]) => keys.map((key) => ({ key, label: GROUPS[key][0] }));
const has = (v: string | string[] | undefined, x: string) => (Array.isArray(v) ? v.includes(x) : v === x);

/** 'All' then the distinct values of `entryKey` in first-seen order. */
const distinct = (entryKey: string, sorted = false) => (items: Entry[]) => {
  const vals = [...new Set(items.flatMap((e) => [one(e.keys[entryKey])]))];
  return ['All', ...(sorted ? vals.sort() : vals)];
};

const fieldPill: PillDef = { label: 'FIELD', key: 'pill', entryKey: 'field', values: () => ['All', ...FIELDS], fieldLabels: true };

/** Papers not opened yet; resources count as unread. */
const readPill: PillDef = { label: 'STATUS', key: 'read', values: () => ['All', 'Unread'], test: (e) => !e.read };

const topicKeywords = (items: Entry[]) => {
  const c = countBy(items, 'tags');
  const top = Object.keys(c)
    .filter((k) => k !== 'All')
    .sort((a, b) => c[b] - c[a])
    .slice(0, 8);
  return ['All', ...top];
};

const SUM_AREAS = ['All', ...SUMMARY_GROUPS];
const USE_ALL = 'All';
const USE_TWO = 'Used 2 or more times';
const USE_FIVE = 'Used 5 or more times';
const USE_RECENT = 'Used in the last 4 runs';

const DATED = { dated: true, presets: 'runs' as PresetSet, per: 5 };
const UNDATED = { dated: false, per: 5 };

export const PAGE_CONFIG: Record<ListPage, ListConfig> = {
  home: {
    ...UNDATED,
    sorts: sorts('field', 'title'),
    groups: groups('field', 'none'),
    pillDefs: [fieldPill, readPill],
    defaults: { sort: 'field', group: 'field', dens: 'comfy' },
  },
  topic: {
    ...DATED,
    sorts: sorts('new', 'old', 'title'),
    groups: groups('month', 'run', 'none'),
    pillDefs: [{ label: 'KEYWORD', key: 'pill', entryKey: 'tags', values: topicKeywords }, readPill],
    defaults: { sort: 'new', group: 'month', pre: 'last4', dens: 'compact' },
  },
  FHE: {
    ...DATED,
    sorts: sorts('new', 'old', 'title'),
    groups: groups('type', 'month', 'none'),
    pillDefs: [{ label: 'TYPE', key: 'pill', entryKey: 'type', values: () => ['All', 'Paper', 'Resource'] }, readPill],
    defaults: { sort: 'new', group: 'type', pre: 'last4', dens: 'compact' },
  },
  conf: {
    ...DATED,
    presets: 'conf',
    sorts: sorts('date', 'due', 'datedesc', 'title'),
    groups: groups('month', 'continent', 'country', 'domain', 'none'),
    pillDefs: [
      { label: 'DOMAIN', key: 'dom', entryKey: 'domain', values: distinct('domain', true) },
      { label: 'CONTINENT', key: 'cont', entryKey: 'continent', values: distinct('continent', true) },
      { label: 'DEADLINE', key: 'due', entryKey: 'due', values: () => ['All', DUE_OPEN] },
    ],
    defaults: { sort: 'date', group: 'month', pre: 'upcoming', dens: 'comfy' },
  },
  sum: {
    ...DATED,
    presets: 'sum',
    sorts: sorts('new', 'old', 'title'),
    groups: groups('group', 'month', 'none'),
    pillDefs: [
      { label: 'AREA', key: 'pill', entryKey: 'group', values: (items) => SUM_AREAS.filter((g) => g === 'All' || items.some((e) => e.keys.group === g)) },
    ],
    defaults: { sort: 'new', group: 'group', pre: 'all', dens: 'comfy' },
  },
  tools: {
    ...UNDATED,
    sorts: sorts('title', 'new', 'old'),
    groups: groups('category', 'none'),
    pillDefs: [{ label: 'CATEGORY', key: 'pill', entryKey: 'category', values: distinct('category') }],
    defaults: { sort: 'title', group: 'category', dens: 'comfy' },
  },
  tags: {
    ...DATED,
    windowRows: false,
    sorts: sorts('count', 'rise', 'recent', 'title'),
    groups: groups('field', 'letter', 'none'),
    pillDefs: [
      fieldPill,
      {
        label: 'USE',
        key: 'use',
        values: () => [USE_ALL, USE_TWO, USE_FIVE, USE_RECENT],
        test: (e, v) => (v === USE_RECENT ? num(e.recent) > 0 : num(e.n) >= (v === USE_FIVE ? 5 : 2)),
      },
    ],
    defaults: { sort: 'count', group: 'field', pre: 'all', dens: 'compact', pills: { use: USE_TWO } },
  },
  archive: {
    ...DATED,
    sorts: sorts('new', 'old', 'title', 'field'),
    groups: groups('month', 'run', 'field', 'none'),
    pillDefs: [
      fieldPill,
      readPill,
      { label: 'KEYWORD', key: 'tag', entryKey: 'tags', hidden: true, chip: (v, labels) => 'Keyword: ' + (labels[v] ?? v.replace(/-/g, ' ')) },
    ],
    defaults: { sort: 'new', group: 'month', pre: 'last4', dens: 'compact' },
  },
  search: {
    ...DATED,
    searchChip: false,
    needsQuery: true,
    sorts: sorts('new', 'old', 'title', 'field'),
    groups: groups('field', 'month', 'none'),
    pillDefs: [fieldPill, readPill],
    defaults: { sort: 'new', group: 'field', pre: 'all', dens: 'compact' },
  },
  saved: {
    ...UNDATED,
    sorts: sorts('new', 'old', 'title', 'field'),
    groups: groups('list', 'type', 'none'),
    pillDefs: [],
    defaults: { sort: 'new', group: 'list', dens: 'comfy' },
  },
};

/** The list page a site page uses: fields other than FHE share the topic list. */
export function listPageOf(page: ListPage | Field): ListPage {
  if (page === 'FHE') return 'FHE';
  return (FIELDS as readonly string[]).includes(page) ? 'topic' : (page as ListPage);
}

export function configFor(page: ListPage | Field): ListConfig {
  return PAGE_CONFIG[listPageOf(page)];
}

/* ---------- page items (mockup page chain) ---------- */

export type ListData = Pick<SiteIndex, 'posts' | 'runs' | 'tags' | 'confs' | 'sums' | 'tools' | 'tfhe'>;

/** FHE page tiles: all, TFHE, FPGA implementations, TFHE on FPGA. */
export type FheTile = 'all' | 'tfhe' | 'fpga' | 'both';

const fheMatch = (tile: FheTile, tags: string[]) =>
  tile === 'all' || (tile === 'both' ? tags.includes('tfhe') && tags.includes('fhe-fpga') : tags.includes(tile === 'tfhe' ? 'tfhe' : 'fhe-fpga'));

/** Items of a list page before any filter. `saved` is built by the caller from the bookmark store. */
export function pageItems(page: ListPage | Field, data: ListData, today: string, opts: { fhe?: FheTile } = {}): Entry[] {
  const lp = listPageOf(page);
  switch (lp) {
    case 'home': {
      const latest = data.runs.length ? data.runs[data.runs.length - 1].date : '';
      return data.posts.filter((p) => p.date === latest).map(paperEntry);
    }
    case 'topic':
      return data.posts.filter((p) => p.field === page).map(paperEntry);
    case 'FHE': {
      const tile = opts.fhe ?? 'all';
      return [
        ...data.posts.filter((p) => p.field === 'FHE' && fheMatch(tile, p.tags)).map(paperEntry),
        ...data.tfhe.filter((r) => fheMatch(tile, r.tags)).map(resEntry),
      ];
    }
    case 'conf':
      return data.confs.map((c) => confEntry(c, today));
    case 'sum':
      return data.sums.map(sumEntry);
    case 'tools':
      return data.tools.map(toolEntry);
    case 'tags':
      return data.tags.map(tagEntry);
    case 'archive':
    case 'search':
      return data.posts.map(paperEntry);
    case 'saved':
      return [];
  }
}

/* ---------- date window (mockup PRE, inWin) ---------- */

function presetsFor(set: PresetSet, today: string, runs: string[], items: Entry[]): Preset[] {
  const p = (key: string, label: string, from: string, to: string): Preset => ({ key, label, from, to });
  if (set === 'conf') {
    return [
      p('upcoming', 'Upcoming', today, ''),
      p('30', 'Next 30 days', today, shiftDays(today, 30)),
      p('90', 'Next 3 months', today, shiftDays(today, 91)),
      p('180', 'Next 6 months', today, shiftDays(today, 183)),
      p('past', 'Past', '', shiftDays(today, -1)),
      p('all', 'All', '', ''),
    ];
  }
  if (set === 'sum') {
    const newest = items.reduce((m, e) => (e.iso > m ? e.iso : m), '') || today;
    return [p('all', 'All', '', ''), p('90', 'Last 3 months', shiftDays(newest, -91), ''), p('180', 'Last 6 months', shiftDays(newest, -183), '')];
  }
  const latest = runs.length ? runs[runs.length - 1] : today;
  const fourth = runs.length ? runs[Math.max(0, runs.length - 4)] : today;
  return [
    p('run', 'Latest run', latest, latest),
    p('last4', 'Last 4 runs', fourth, latest),
    p('month', 'This month', latest.slice(0, 8) + '01', latest),
    p('90', 'Last 3 months', shiftDays(latest, -91), latest),
    p('all', 'All time', '', ''),
  ];
}

/**
 * The page's date window: a preset, else the custom `from`/`to`, else the page default.
 * `runs` are all run dates, oldest first; `items` anchor the deep summary presets on the newest one.
 */
export function resolveWindow(q: Partial<ListQuery>, cfg: ListConfig, today: string, runs: string[], items: Entry[]): ListWindow & { presets: Preset[] } {
  if (!cfg.dated) return { pre: 'all', from: '', to: '', presets: [] };
  const presets = presetsFor(cfg.presets ?? 'runs', today, runs, items);
  const pre = q.pre || (q.from || q.to ? 'custom' : cfg.defaults.pre || 'all');
  const row = presets.find((x) => x.key === pre);
  return { pre, from: row ? row.from : q.from || '', to: row ? row.to : q.to || '', presets };
}

const inWindow = (w: ListWindow, iso: string, isoEnd?: string) => (!w.from || (isoEnd || iso) >= w.from) && (!w.to || iso <= w.to);

/* ---------- the pipeline ---------- */

function countBy(items: Entry[], entryKey: string): Record<string, number> {
  const c: Record<string, number> = { All: items.length };
  for (const e of items) for (const v of ([] as string[]).concat(e.keys[entryKey] ?? [])) c[v] = (c[v] || 0) + 1;
  return c;
}

const isOff = (v: string | undefined) => !v || v === 'All';

/**
 * Runs the list: pills filter, search, date window, sort, group, per-group pager.
 * `q` is merged over `cfg.defaults`; `today` (YYYY-MM-DD) and `runs` (run dates, oldest first) feed the date presets; `labels` (tag to tag_names.yml label) names the keyword chip.
 */
export function runList(items: Entry[], q: Partial<ListQuery>, cfg: ListConfig, today: string, runs: string[], labels: Record<string, string> = {}): ListResult {
  const pills: Record<string, string> = { ...cfg.defaults.pills, ...q.pills };
  const pillTest = (d: PillDef, e: Entry, v: string) => (d.test ? d.test(e, v) : has(e.keys[d.entryKey ?? ''], v));

  /** Passes every pill filter except that of `skip`. */
  const passes = (e: Entry, skip?: PillDef) => cfg.pillDefs.every((d) => d === skip || isOff(pills[d.key]) || pillTest(d, e, pills[d.key]));

  // 1. search: plain substring of the normalised query in the normalised text, never a RegExp
  const rawQ = q.q ?? cfg.defaults.q ?? '';
  const needle = searchText(rawQ);
  let dated = needle ? items.filter((e) => e.text.includes(needle)) : items;

  // 2. date window (resources are undated; tags rebuild their stats for the window instead)
  const { presets, ...window } = resolveWindow(q, cfg, today, runs, items);
  if (cfg.dated && cfg.windowRows !== false) dated = dated.filter((e) => e.kind === 'Resource' || inWindow(window, e.iso, e.isoEnd));

  // 3. pills
  let shown = cfg.needsQuery && !needle ? [] : dated.filter((e) => passes(e));

  // 4. sort
  const has1 = (list: { key: string }[], k: string | undefined) => !!k && list.some((x) => x.key === k);
  const sort = has1(cfg.sorts, q.sort) ? q.sort! : cfg.sorts[0]?.key ?? '';
  const group = has1(cfg.groups, q.group) ? q.group! : cfg.groups[0]?.key ?? 'none';
  if (sort) shown = [...shown].sort(SORTS[sort][1]);

  // 5. group
  const gmap = new Map<string, Entry[]>();
  for (const e of shown) {
    const k = GROUPS[group][1](e) || '';
    let g = gmap.get(k);
    if (!g) gmap.set(k, (g = []));
    g.push(e);
  }
  const order = [...gmap.keys()];
  const fixed = FIXED_ORDER[group];
  if (fixed) order.sort((x, y) => fixed(x) - fixed(y));
  else if (BY_SIZE.includes(group)) order.sort((x, y) => gmap.get(y)!.length - gmap.get(x)!.length || cmp(x, y));

  // 6. pager, per group
  const per = group === 'none' ? cfg.per * 2 : cfg.per;
  const pg = q.pg ?? {};
  const shut = q.shut ?? {};
  const outGroups: ListGroup[] = order.map((key) => {
    const all = gmap.get(key)!;
    const pages = Math.max(1, Math.ceil(all.length / per));
    const page = Math.max(0, Math.min(pg[key] || 0, pages - 1));
    const isShut = !!shut[key];
    return {
      key,
      label: group === 'none' ? '' : groupLabel(group, key),
      rows: isShut ? [] : all.slice(page * per, page * per + per),
      page,
      pages,
      count: all.length,
      shut: isShut,
    };
  });

  const active: ListResult['active'] = [];
  for (const d of cfg.pillDefs) if (d.chip && !isOff(pills[d.key])) active.push({ label: d.chip(pills[d.key], labels), clearKey: d.key });
  if (needle && cfg.searchChip !== false) active.push({ label: 'Search: ' + rawQ, clearKey: 'q' });

  const pillRows: PillRow[] = cfg.pillDefs
    .filter((d) => !d.hidden)
    .map((d) => {
      // A count is what picking the value would list, with the other filters as they are.
      const others = dated.filter((e) => passes(e, d));
      return {
        label: d.label,
        key: d.key,
        value: pills[d.key] || 'All',
        options: (d.values ? d.values(items) : ['All']).map((v) => ({
          value: v,
          label: v === 'All' ? 'All' : d.fieldLabels ? FIELD_SHORT[v as Field] || v : v.replace(/-/g, ' '),
          n: v === 'All' ? others.length : others.filter((e) => pillTest(d, e, v)).length,
        })),
      };
    });

  const pillOf = (from: Record<string, string> | undefined, key: string) => from?.[key] || 'All';
  const filtered =
    (!!needle && cfg.searchChip !== false) ||
    (!!cfg.dated && window.pre !== (cfg.defaults.pre ?? 'all')) ||
    cfg.pillDefs.some((d) => pillOf(pills, d.key) !== pillOf(cfg.defaults.pills, d.key));

  return {
    total: items.length,
    shown: shown.length,
    entries: shown,
    groups: outGroups,
    per,
    filtered,
    active,
    pills: pillRows,
    sort,
    group,
    dens: q.dens ?? cfg.defaults.dens ?? 'comfy',
    window,
    presets,
  };
}
