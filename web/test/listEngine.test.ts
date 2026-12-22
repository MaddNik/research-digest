// @vitest-environment node
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildRuns, readPosts } from '../scripts/data/posts';
import { readTfhe, readTools } from '../scripts/data/resources';
import { readSummaries } from '../scripts/data/summaries';
import { confEntry, paperEntry, resEntry, sumEntry, tagEntry, toolEntry, type Entry } from '../src/lib/entries';
import { PAGE_CONFIG, configFor, pageItems, resolveWindow, runList, type ListData, type ListResult } from '../src/lib/listEngine';
import { fixtureConferences } from './confFixture';
import { buildTags } from '../src/lib/tags';
import type { Post } from '../src/lib/types';

const ROOT = resolve(__dirname, '../..');
// Data moves weekly: pin the brief's numbers to posts up to the 2026-12-11 run.
const CUTOFF = '2026-12-11';
const TODAY = '2026-12-21';

const rowsOf = (r: ListResult) => r.groups.reduce((a, g) => a + g.rows.length, 0);

let data: ListData;
let runDates: string[];
let posts: Post[];

beforeAll(() => {
  posts = readPosts(ROOT).filter((p) => p.date <= CUTOFF);
  const runs = buildRuns(posts);
  runDates = runs.map((r) => r.date);
  const tools = readTools(ROOT);
  const tfhe = readTfhe(ROOT);
  data = {
    posts,
    runs,
    tags: buildTags(posts, runs, {}),
    confs: fixtureConferences(),
    sums: readSummaries(ROOT).filter((x) => x.date <= CUTOFF),
    tools,
    tfhe,
  };
});

const list = (page: Parameters<typeof configFor>[0], q: Parameters<typeof runList>[1] = {}, opts = {}) =>
  runList(pageItems(page, data, TODAY, opts), q, configFor(page), TODAY, runDates);

describe('home', () => {
  it('lists the latest run: 35 papers in 5 field groups, at most 5 rows each', () => {
    const r = list('home');
    expect(r.total).toBe(35);
    expect(r.shown).toBe(35);
    expect(r.groups.map((g) => g.key)).toEqual(['Photonics', 'PQC', 'FHE', 'Cryptography', 'Hardware Security']);
    expect(r.groups.map((g) => g.label)).toEqual(['Photonics', 'Post-quantum cryptography', 'Homomorphic encryption', 'Cryptography', 'Hardware security']);
    expect(r.groups.map((g) => g.count)).toEqual([7, 8, 6, 8, 6]);
    expect(rowsOf(r)).toBe(25);
    expect(r.sort).toBe('field');
    expect(r.group).toBe('field');
  });

  it('pill Photonics leaves 7; search quantum leaves 9', () => {
    expect(list('home', { pills: { pill: 'Photonics' } }).shown).toBe(7);
    const q = list('home', { q: 'quantum' });
    expect(q.shown).toBe(9);
    expect(q.active).toEqual([{ label: 'Search: quantum', clearKey: 'q' }]);
  });

  it('offers the field pill, each count as if only that value were picked', () => {
    const r = list('home', { pills: { pill: 'PQC' } });
    expect(r.pills[0].label).toBe('FIELD');
    expect(r.pills[0].value).toBe('PQC');
    expect(r.pills[0].options.map((o) => [o.label, o.n])).toEqual([
      ['All', 35],
      ['Photonics', 7],
      ['PQC', 8],
      ['FHE', 6],
      ['Cryptography', 8],
      ['Hardware security', 6],
    ]);
    expect(r.shown).toBe(8);
  });
});

describe('topics and FHE (default window: last 4 runs)', () => {
  it.each([
    ['Photonics', 27, 181],
    ['PQC', 29, 158],
    ['Cryptography', 28, 157],
    ['Hardware Security', 25, 145],
  ] as const)('%s shows %i of %i', (page, shown, total) => {
    const r = list(page);
    expect(r.total).toBe(total);
    expect(r.shown).toBe(shown);
    expect(r.window).toEqual({ pre: 'last4', from: runDates[runDates.length - 4], to: CUTOFF });
    expect(r.group).toBe('month');
    expect(r.dens).toBe('compact');
  });

  it('FHE mixes 123 papers and every resource; resources ignore the date window', () => {
    // Resource files are undated, so their count is read, not pinned (mockup: 21, giving 44 of 148).
    const r = list('FHE');
    expect(r.total).toBe(123 + data.tfhe.length);
    expect(r.shown).toBe(23 + data.tfhe.length);
    expect(r.groups.map((g) => g.key).sort()).toEqual(['Paper', 'Resource']);
    expect(r.groups.find((g) => g.key === 'Resource')!.count).toBe(data.tfhe.length);
  });

  it('topic KEYWORD pill: All then up to 8 keywords by count, counted over the window', () => {
    for (const page of ['Photonics', 'PQC', 'Cryptography', 'Hardware Security'] as const) {
      const r = list(page, { pre: 'all' });
      const opts = r.pills[0].options;
      expect(r.pills[0].label).toBe('KEYWORD');
      expect(opts[0]).toEqual({ value: 'All', label: 'All', n: r.total });
      expect(opts.length).toBeLessThanOrEqual(9);
      for (let i = 2; i < opts.length; i++) expect(opts[i - 1].n! >= opts[i].n!).toBe(true);
      const top = list(page, { pills: { pill: opts[1].value }, pre: 'all' });
      expect(top.shown).toBe(opts[1].n);
    }
  });

  it('a keyword pill filters inside the default window', () => {
    const top = list('Photonics').pills[0].options[1].value;
    const from = runDates[runDates.length - 4];
    const want = posts.filter((p) => p.field === 'Photonics' && p.date >= from && p.tags.includes(top)).length;
    expect(want).toBeGreaterThan(0);
    expect(list('Photonics', { pills: { pill: top } }).shown).toBe(want);
  });

  it('FHE tile filter: tfhe and fpga select by tag', () => {
    const items = pageItems('FHE', data, TODAY, { fhe: 'both' });
    for (const e of items) expect(e.keys.tags).toEqual(expect.arrayContaining(['tfhe', 'fhe-fpga']));
  });
});

describe('archive', () => {
  it('defaults to the last 4 runs grouped by month: 132 of 764', () => {
    const r = list('archive');
    expect(r.total).toBe(764);
    expect(r.shown).toBe(132);
    expect(r.presets.map((p) => p.label)).toEqual(['Latest run', 'Last 4 runs', 'This month', 'Last 3 months', 'All time']);
    expect(list('archive', { pre: 'run' }).shown).toBe(35);
    expect(list('archive', { pre: 'month' }).window).toEqual({ pre: 'month', from: '2026-12-01', to: CUTOFF });
  });

  it('a window keeps an event that started before it but ends inside it', () => {
    const c = { ...data.confs[0], start: '2026-12-19', end: '2026-12-23' };
    const r = runList([confEntry(c, TODAY)], {}, configFor('conf'), TODAY, runDates);
    expect(r.shown).toBe(1);
    expect(r.groups[0].rows[0].dateSub).toBe('on now');
  });

  it('a custom window 2026-10-01 to 2026-10-31 matches the October posts', () => {
    const r = list('archive', { from: '2026-10-01', to: '2026-10-31' });
    expect(r.window.pre).toBe('custom');
    expect(r.shown).toBe(posts.filter((p) => p.date.startsWith('2026-10')).length);
    expect(r.groups.map((g) => g.label)).toEqual(['October 2026']);
  });

  it('pages 5 rows per group: page 1 then the next 5, out-of-range page clamps', () => {
    const r0 = list('archive', { pre: 'all' });
    const g0 = r0.groups[0];
    expect(g0.rows).toHaveLength(5);
    expect(g0.page).toBe(0);
    expect(g0.pages).toBe(Math.ceil(g0.count / 5));
    const r1 = list('archive', { pre: 'all', pg: { [g0.key]: 1 } });
    const g1 = r1.groups.find((g) => g.key === g0.key)!;
    expect(g1.rows).toHaveLength(5);
    expect(g1.page).toBe(1);
    // Pages 0 and 1 together are the group's first 10 rows, newest first.
    const first10 = list('archive', { pre: 'all', group: 'none' })
      .groups[0].rows.filter((e) => e.keys.month === g0.key)
      .slice(0, 10);
    const inMonth = posts.filter((p) => p.date.slice(0, 7) === g0.key).length;
    expect(inMonth).toBeGreaterThanOrEqual(10);
    expect(first10.length).toBe(10);
    expect([...g0.rows, ...g1.rows].map((e) => e.id)).toEqual(first10.map((e) => e.id));
    const rN = list('archive', { pre: 'all', pg: { [g0.key]: 999 } });
    expect(rN.groups.find((g) => g.key === g0.key)!.page).toBe(g0.pages - 1);
  });

  it('no grouping pages 10 rows; a shut group has no rows', () => {
    const r = list('archive', { pre: 'all', group: 'none' });
    expect(r.groups).toHaveLength(1);
    expect(r.groups[0].rows).toHaveLength(10);
    const s = list('archive', { pre: 'all', shut: { '2026-12': true } });
    expect(s.groups.find((g) => g.key === '2026-12')!.rows).toHaveLength(0);
  });

  it('a keyword filter from the tags page shows an active chip', () => {
    const r = list('archive', { pre: 'all', pills: { tag: 'boson-sampling' } });
    expect(r.active).toEqual([{ label: 'Keyword: boson sampling', clearKey: 'tag' }]);
    expect(r.shown).toBe(posts.filter((p) => p.tags.includes('boson-sampling')).length);
  });

  it('the keyword chip uses the tag_names.yml label when one is given (R17)', () => {
    const items = pageItems('archive', data, TODAY);
    const r = runList(items, { pre: 'all', pills: { tag: 'boson-sampling' } }, configFor('archive'), TODAY, runDates, { 'boson-sampling': 'Boson Sampling' });
    expect(r.active).toEqual([{ label: 'Keyword: Boson Sampling', clearKey: 'tag' }]);
  });

  it('sorts newest first by default and oldest first on request', () => {
    const r = list('archive', { pre: 'all', group: 'none', sort: 'old' });
    expect(r.groups[0].rows[0].iso).toBe(runDates[0]);
    expect(list('archive', { pre: 'all', group: 'none' }).groups[0].rows[0].iso).toBe(CUTOFF);
  });
});

describe('search', () => {
  it('shows nothing until a query is typed, then matches with no search chip', () => {
    expect(list('search').shown).toBe(0);
    const r = list('search', { q: 'quantum' });
    expect(r.shown).toBe(posts.filter((p) => /quantum/i.test(p.title + ' ' + p.tags.join(' ') + ' ' + p.byline)).length);
    expect(r.active).toEqual([]);
  });

  it("trims and lower-cases: '  TFHE ' equals 'tfhe'", () => {
    const a = list('search', { q: '  TFHE ' });
    const b = list('search', { q: 'tfhe' });
    expect(a.shown).toBeGreaterThan(0);
    expect(a.shown).toBe(b.shown);
  });

  it("hyphens and spaces match alike: 'side-channel', 'side channel', '  Side-Channel '", () => {
    const a = list('archive', { q: 'side-channel', pre: 'all' }).shown;
    expect(a).toBeGreaterThan(0);
    expect(list('archive', { q: 'side channel', pre: 'all' }).shown).toBe(a);
    expect(list('archive', { q: '  Side-Channel ', pre: 'all' }).shown).toBe(a);
    expect(list('archive', { q: 'side   channel', pre: 'all' }).shown).toBe(a);
    const sums = list('sum', { q: 'side-channel' }).shown;
    expect(list('sum', { q: 'side channel' }).shown).toBe(sums);
  });

  it("'C++ (FPGA)' does not throw and matches literally", () => {
    const hit = { ...paperEntry(posts[0]), id: 'x1', text: 'a c++ (fpga) toolchain' } as Entry;
    const miss = { ...paperEntry(posts[0]), id: 'x2', text: 'c fpga toolchain' } as Entry;
    const cfg = configFor('archive');
    let r!: ListResult;
    expect(() => (r = runList([hit, miss], { q: 'C++ (FPGA)', pre: 'all' }, cfg, TODAY, runDates))).not.toThrow();
    expect(r.shown).toBe(1);
    expect(r.groups[0].rows[0].id).toBe('x1');
    expect(list('search', { q: 'C++ (FPGA)' }).shown).toBe(0);
  });
});

describe('tags', () => {
  it('ports the mockup tag row: per-field kicker, first and last use, latest title', () => {
    const e = tagEntry(data.tags.find((t) => t.tag === 'boson-sampling')!);
    expect(e.kicker).toBe('PHOTONICS 2');
    expect(e.desc).toBe('Latest: Universal Quantum Particle Sampling with a Programmable Photonic Processor');
    expect(e.meta).toBe('first 16 Oct / last 4 Dec / 1 in the last 4 runs');
  });

  it('field ties go to the field seen first, newest post first (mockup order), as the mockup', () => {
    const mk = (title: string, date: string, field: Post['field']): Post => ({ ...posts[0], slug: title, url: title, title, date, field, tags: ['t'] });
    const [t] = buildTags([mk('A', '2026-01-08', 'PQC'), mk('B', '2026-01-08', 'Photonics'), mk('C', '2026-01-01', 'FHE')], [], {});
    expect(t.fields).toEqual([{ field: 'Photonics', n: 1 }, { field: 'PQC', n: 1 }, { field: 'FHE', n: 1 }]);
    expect(t.field).toBe('Photonics');
    expect(t).toMatchObject({ first: '2026-01-01', last: '2026-01-08', latestTitle: 'A', count: 3 });
  });

  it('opens on keywords used 2 or more times in all time, grouped by field, sorted by count; All lists every one', () => {
    const r = list('tags');
    expect(r.total).toBe(data.tags.length);
    expect(r.shown).toBe(data.tags.filter((t) => t.count >= 2).length);
    expect(list('tags', { pills: { use: 'All' } }).shown).toBe(data.tags.length);
    expect(r.window.pre).toBe('all');
    const rows = r.groups[0].rows;
    for (let i = 1; i < rows.length; i++) expect(rows[i - 1].n! >= rows[i].n!).toBe(true);
  });

  it('sort by rise orders by recent minus before, then count', () => {
    const r = list('tags', { sort: 'rise', group: 'none' });
    expect(r.sort).toBe('rise');
    const all = pageItems('tags', data, TODAY);
    const best = Math.max(...all.map((e) => e.rise!));
    const rows = r.groups[0].rows;
    expect(rows[0].rise).toBe(best);
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1], b = rows[i];
      expect(a.rise! > b.rise! || (a.rise === b.rise && a.n! >= b.n!)).toBe(true);
    }
  });

  it('the use pill keeps keywords used 5 or more times', () => {
    const r = list('tags', { pills: { use: 'Used 5 or more times' } });
    expect(r.shown).toBe(data.tags.filter((t) => t.count >= 5).length);
  });

  it('the tags window does not drop rows (the page rebuilds tag stats for the window)', () => {
    expect(list('tags', { pre: 'run', pills: { use: 'All' } }).shown).toBe(data.tags.length);
    expect(resolveWindow({ pre: 'run' }, configFor('tags'), TODAY, runDates, [])).toMatchObject({ from: CUTOFF, to: CUTOFF });
  });
});

describe('conferences, deep summaries, tools', () => {
  it('conferences default to upcoming, soonest first, grouped by month', () => {
    const r = list('conf');
    expect(r.total).toBe(data.confs.length);
    expect(r.window).toEqual({ pre: 'upcoming', from: TODAY, to: '' });
    expect(r.shown).toBe(data.confs.filter((c) => (c.end ?? c.start) >= TODAY).length);
    expect(r.sort).toBe('date');
    const firsts = r.groups.map((g) => g.key);
    expect([...firsts].sort()).toEqual(firsts);
    expect(r.presets.map((p) => p.label)).toEqual(['Upcoming', 'Next 30 days', 'Next 3 months', 'Next 6 months', 'Past', 'All']);
    const past = list('conf', { pre: 'past' });
    expect(past.window).toEqual({ pre: 'past', from: '', to: '2026-12-20' });
  });

  it('conference domain and continent pills filter together', () => {
    const r = list('conf', { pre: 'all', pills: { dom: 'Cryptography', cont: 'Europe' } });
    expect(r.shown).toBe(data.confs.filter((c) => c.domain === 'Cryptography' && c.continent === 'Europe').length);
    expect(r.pills.map((p) => p.label)).toEqual(['DOMAIN', 'CONTINENT', 'DEADLINE']);
  });

  it('a count is what picking the value lists, with the date window, search and other filters as they are', () => {
    const q = { q: 'crypto', pills: { cont: 'Europe' } };
    const r = list('conf', q);
    for (const row of r.pills) {
      for (const o of row.options) expect(o.n).toBe(list('conf', { ...q, pills: { ...q.pills, [row.key]: o.value } }).shown);
    }
  });

  it('filtered says whether anything differs from the page defaults', () => {
    expect(list('conf').filtered).toBe(false);
    expect(list('conf', { pre: '30' }).filtered).toBe(true);
    expect(list('conf', { pre: '', from: '2027-01-01' }).filtered).toBe(true);
    expect(list('conf', { pills: { dom: 'Photonics' } }).filtered).toBe(true);
    expect(list('tags').filtered).toBe(false);
    expect(list('tags', { pills: { use: 'All' } }).filtered).toBe(true);
    expect(list('home', { q: 'x' }).filtered).toBe(true);
    expect(list('search', { q: 'x' }).filtered).toBe(false);
  });

  it('deep summaries: all by default, grouped by area; quantum finds 3', () => {
    const r = list('sum');
    expect(r.total).toBe(data.sums.length);
    expect(r.shown).toBe(data.sums.length);
    expect(r.group).toBe('group');
    expect(list('sum', { q: 'quantum' }).shown).toBe(3);
  });

  it('tools: every tool, A to Z by category; search matches name, summary, org or category', () => {
    const r = list('tools');
    expect(r.total).toBe(data.tools.length);
    expect(r.sort).toBe('title');
    expect(r.group).toBe('category');
    const hits = data.tools.filter((t) => (t.name + ' ' + t.summary + ' ' + t.org + ' ' + t.category).toLowerCase().includes('quantum'));
    expect(hits.length).toBeGreaterThan(0);
    expect(list('tools', { q: 'quantum' }).shown).toBe(hits.length);
    const firstRows = r.groups[0].rows.map((e) => e.sortTitle);
    expect(firstRows).toEqual([...firstRows].sort());
  });

  it.each(['home', 'Photonics', 'FHE', 'conf', 'sum', 'tools', 'tags', 'archive'] as const)('no %s entry shows "undefined"', (page) => {
    for (const e of pageItems(page, data, TODAY)) {
      const strings = [e.id, e.title, e.meta, e.desc, e.iso, e.text, e.url, e.kicker, e.dateTop, e.dateSub, ...Object.values(e.keys).flat()];
      for (const v of strings) expect(String(v)).not.toMatch(/undefined|NaN/);
    }
  });
});

describe('entry ids are bookmark-compatible and unique', () => {
  it('uses the old rt_lists ids', () => {
    expect(paperEntry(posts[0]).id).toBe(posts[0].url);
    expect(paperEntry(posts[0]).kind).toBe('Paper');
    expect(sumEntry(data.sums[0]).id).toBe(data.sums[0].url);
    expect(sumEntry(data.sums[0]).kind).toBe('Deep Summary');
    expect(toolEntry(data.tools[0]).id).toBe(data.tools[0].url);
    expect(confEntry(data.confs[0], TODAY).id).toBe('c:' + data.confs[0].name);
    expect(tagEntry(data.tags[0]).id).toBe('g:' + data.tags[0].tag);
    expect(resEntry(data.tfhe[0]).id).toBe(data.tfhe[0].url);
    expect(resEntry({ ...data.tfhe[0], url: undefined }).id).toBe('r:' + data.tfhe[0].name);
  });

  it('every tool has a url', () => {
    for (const t of data.tools) expect(t.url).toMatch(/^https?:\/\//);
  });

  it.each(['archive', 'FHE', 'conf', 'sum', 'tools', 'tags'] as const)('ids are unique on %s', (page) => {
    const ids = pageItems(page, data, TODAY).map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('conference rows count days from the given today', () => {
    const c = data.confs.find((x) => x.start > TODAY)!;
    const e = confEntry(c, TODAY);
    expect(e.dateSub).toMatch(/^in \d+ days$/);
    expect(confEntry(c, c.start).dateSub).toBe('on now');
    expect(confEntry(c, '2099-01-01').dateSub).toBe('ended');
  });

  it('PAGE_CONFIG keeps the mockup defaults', () => {
    expect(PAGE_CONFIG.home.defaults).toMatchObject({ sort: 'field', group: 'field' });
    expect(PAGE_CONFIG.saved.defaults).toMatchObject({ sort: 'new', group: 'list' });
    expect(PAGE_CONFIG.archive.sorts.map((s) => s.label)).toEqual(['Newest first', 'Oldest first', 'A to Z', 'Field']);
  });
});
