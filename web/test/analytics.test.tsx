import { resolve } from 'node:path';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/preact';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readTagNames } from '../scripts/build-data';
import { readConferences } from '../scripts/data/conferences';
import { buildRuns, readPosts } from '../scripts/data/posts';
import { readTfhe, readTools } from '../scripts/data/resources';
import { readSummaries } from '../scripts/data/summaries';
import { App } from '../src/App';
import { _resetListsMemory } from '../src/lib/bookmarks';
import { loadSiteIndex } from '../src/lib/data';
import { buildTags, risingTags } from '../src/lib/tags';
import type { SiteIndex } from '../src/lib/types';

const ROOT = resolve(__dirname, '../..');
// Data moves weekly: pin the numbers to posts up to the 2026-12-11 run, seen on 2026-12-21.
const CUTOFF = '2026-12-11';

let index: SiteIndex;

beforeAll(() => {
  const posts = readPosts(ROOT).filter((p) => p.date <= CUTOFF);
  const runs = buildRuns(posts);
  index = {
    posts,
    runs,
    tags: buildTags(posts, runs, readTagNames(ROOT)),
    confs: readConferences(ROOT),
    sums: readSummaries(ROOT).filter((s) => s.date <= CUTOFF),
    tools: readTools(ROOT),
    tfhe: readTfhe(ROOT),
    builtAt: '2026-12-21T00:00:00Z',
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => (String(url).endsWith('data/index.json') ? new Response(JSON.stringify(index)) : new Response('not found', { status: 404 }))),
  );
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 21, 12) });
});

afterAll(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

beforeEach(() => {
  localStorage.clear();
  _resetListsMemory();
});

afterEach(() => cleanup());

async function open(path: string) {
  window.history.replaceState(null, '', '/research-digest' + path);
  render(<App />);
  await act(async () => {
    await loadSiteIndex();
  });
  expect(document.querySelector('[data-page-ready]')).toBeTruthy();
}

const countLine = () => screen.getByText(/^\d+ OF \d+ [A-Z]+$/).textContent!;
const seriesPaths = (chart: Element) => chart.querySelectorAll('path[data-series]');

describe('Analytics', () => {
  it('has the header, the figures and the sections in the mockup order', async () => {
    await open('/analytics/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Analytics');
    expect(screen.getByText(`BROWSE / ${index.posts.length} PAPERS / ${index.runs.length} RUNS`)).toBeTruthy();
    expect(screen.getByText('LARGEST FIELDS')).toBeTruthy();
    const h2 = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(h2).toEqual(['Papers per run', 'Runs by field', 'Field share by month', 'Sources', 'Keyword trends', 'Papers by field']);
    expect(screen.getByText('weekly runs').previousElementSibling!.textContent).toBe(String(index.runs.length));
    expect(screen.getByText('RANDOM PAPER FROM THIS RUN')).toBeTruthy();
  });

  it('a legend toggle removes one line (5 to 4) and brings it back', async () => {
    await open('/analytics/');
    const chart = screen.getByRole('img', { name: 'Papers per weekly run by field' });
    expect(seriesPaths(chart)).toHaveLength(5);
    const pqc = screen.getByRole('button', { name: 'PQC' });
    expect(pqc.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(pqc);
    expect(seriesPaths(chart)).toHaveLength(4);
    expect(pqc.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(pqc);
    expect(seriesPaths(chart)).toHaveLength(5);
  });

  it('the line chart numbers are readable without hover', async () => {
    await open('/analytics/');
    const table = screen.getByRole('table', { name: 'Papers per weekly run by field' });
    expect(table.querySelectorAll('tbody tr')).toHaveLength(index.runs.length);
    const last = table.querySelectorAll('tbody tr')[index.runs.length - 1];
    expect(last.querySelector('th')!.textContent).toBe('11 Dec');
    expect(last.querySelectorAll('td')[0].textContent).toBe('7');
  });

  it('the heatmap is 5 rows by 29 cells; Photonics on 2026-12-11 opens that run in the archive (7 papers)', async () => {
    await open('/analytics/');
    const heat = screen.getByRole('group', { name: 'Runs by field' });
    const rows = heat.querySelectorAll('[data-heat-row]');
    expect(rows).toHaveLength(5);
    for (const r of rows) expect(r.querySelectorAll('a')).toHaveLength(29);
    const cell = within(heat).getByRole('link', { name: 'Photonics, run of 11 Dec: 7 papers' });
    expect(cell.getAttribute('title')).toBe('Photonics, run of 11 Dec: 7 papers');
    fireEvent.click(cell);
    await waitFor(() => expect(window.location.pathname).toBe('/research-digest/archives/'));
    const q = new URLSearchParams(window.location.search);
    expect(q.get('from')).toBe('2026-12-11');
    expect(q.get('to')).toBe('2026-12-11');
    expect(q.get('pill.pill')).toBe('Photonics');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Archive');
    expect(countLine()).toBe(`7 OF ${index.posts.length} PAPERS`);
  });

  it('sources read IACR ePrint 407 (53%) and arXiv 357 (47%) on the 764 posts', async () => {
    expect(index.posts).toHaveLength(764);
    await open('/analytics/');
    const src = screen.getByRole('region', { name: 'Sources' });
    const rows = [...src.querySelectorAll('[data-bar]')].map((r) => r.textContent);
    expect(rows).toEqual(['IACR ePrint407 53%', 'arXiv357 47%']);
  });

  it('field share has 7 months with October 189, each segment readable without hover', async () => {
    await open('/analytics/');
    const share = screen.getByRole('region', { name: 'Field share by month' });
    const months = share.querySelectorAll('[data-month]');
    expect(months).toHaveLength(7);
    const oct = [...months].find((m) => m.getAttribute('data-month') === '2026-10')!;
    expect(oct.querySelector('[data-total]')!.textContent).toBe('189');
    const n = index.posts.filter((p) => p.date.startsWith('2026-10') && p.field === 'Photonics').length;
    expect(within(oct as HTMLElement).getByText(`Photonics, October: ${n} of 189 (${Math.round((100 * n) / 189)}%)`)).toBeTruthy();
  });

  it('a keyword trend opens the archive on that keyword over the last 4 runs', async () => {
    const top = risingTags(index.tags, 8);
    expect(top.length).toBeGreaterThan(0);
    await open('/analytics/');
    const trends = screen.getByRole('region', { name: 'Keyword trends' });
    const links = within(trends).getAllByRole('link');
    expect(links).toHaveLength(top.length);
    fireEvent.click(links[0]);
    await waitFor(() => expect(window.location.pathname).toBe('/research-digest/archives/'));
    expect(new URLSearchParams(window.location.search).get('pill.tag')).toBe(top[0].tag);
    expect(countLine()).toBe(`${top[0].recent} OF ${index.posts.length} PAPERS`);
  });

  it('papers by field shows every field total', async () => {
    await open('/analytics/');
    const tot = screen.getByRole('region', { name: 'Papers by field' });
    const rows = [...tot.querySelectorAll('[data-bar]')].map((r) => r.textContent);
    const n = (f: string) => index.posts.filter((p) => p.field === f).length;
    expect(rows).toEqual([`Photonics${n('Photonics')}`, `PQC${n('PQC')}`, `FHE${n('FHE')}`, `Cryptography${n('Cryptography')}`, `Hardware security${n('Hardware Security')}`]);
  });

  it('the random paper is from the latest run, opens the panel, and shuffles', async () => {
    await open('/analytics/');
    const box = screen.getByText('RANDOM PAPER FROM THIS RUN').closest('[data-random]') as HTMLElement;
    const week = index.posts.filter((p) => p.date === CUTOFF);
    const titleBtn = box.querySelector('[data-pick]') as HTMLButtonElement;
    const first = titleBtn.textContent!;
    const paper = week.find((p) => p.title === first)!;
    expect(paper).toBeTruthy();
    fireEvent.click(within(box).getByRole('button', { name: 'Another random paper' }));
    expect((box.querySelector('[data-pick]') as HTMLElement).textContent).not.toBe(first);
    fireEvent.click(box.querySelector('[data-pick]')!);
    const slug = new URLSearchParams(window.location.search).get('paper');
    expect(week.some((p) => p.slug === slug)).toBe(true);
  });
});

describe('Topic field chart (R26)', () => {
  it('each topic page has one line in the field colour, named for the field', async () => {
    await open('/photonics/');
    const chart = screen.getByRole('img', { name: 'Photonics papers per run' });
    const lines = seriesPaths(chart);
    expect(lines).toHaveLength(1);
    expect(lines[0].getAttribute('stroke')).toBe('#3BABC4');
    cleanup();
    await open('/fhe/');
    expect(seriesPaths(screen.getByRole('img', { name: 'FHE papers per run' }))[0].getAttribute('stroke')).toBe('#CD8B3D');
  });
});
