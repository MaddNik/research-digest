import { resolve } from 'node:path';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/preact';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readTagNames } from '../scripts/build-data';
import { readConferences } from '../scripts/data/conferences';
import { buildRuns, readPosts } from '../scripts/data/posts';
import { readTfhe, readTools } from '../scripts/data/resources';
import { readSummaries } from '../scripts/data/summaries';
import { App } from '../src/App';
import { _resetListsMemory, RT_KEY } from '../src/lib/bookmarks';
import { loadSiteIndex } from '../src/lib/data';
import { fmtDay } from '../src/lib/dates';
import { pageItems } from '../src/lib/listEngine';
import { buildTags } from '../src/lib/tags';
import type { SiteIndex } from '../src/lib/types';

const ROOT = resolve(__dirname, '../..');
// Data moves weekly: pin the numbers to posts up to the 2026-12-11 run, seen on 2026-12-21.
const CUTOFF = '2026-12-11';
const TODAY = '2026-12-21';
const FORCE_UPDATE = 'https://github.com/MaddNik/research-digest/actions/workflows/weekly-digest.yml';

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
  // The shell reads today from the clock once; pin it (Date only, so testing-library timers stay real).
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
  // Inside act, so the page that mounts when the index arrives has run its effects (list subscriptions) before the test acts.
  render(<App />);
  await act(async () => {
    await loadSiteIndex();
  });
  expect(document.querySelector('[data-page-ready]')).toBeTruthy();
}

const countLine = () => screen.getByText(/^\d+ OF \d+ [A-Z]+$/).textContent!;
const rows = () => [...document.querySelectorAll('article.rt-row')] as HTMLElement[];
const rowTitles = () => rows().map((a) => a.querySelector('.rt-title')!.textContent);

describe('Home', () => {
  it('shows the run count, the difference to the previous run and the next run from today', async () => {
    await open('/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Research tracker');
    const run = screen.getByRole('region', { name: 'This run' });
    expect(within(run).getByText('RUN OF 11 DEC 2026')).toBeTruthy();
    expect(within(run).getByText('35')).toBeTruthy();
    expect(within(run).getByText('1 more than the run of 4 Dec (34). Next run 25 Dec.')).toBeTruthy();
    expect(screen.getByText(`RUN ${index.runs.length} / 11 DEC 2026 / NEXT RUN 25 DEC`)).toBeTruthy();
    expect(countLine()).toBe('35 OF 35 PAPERS');
  });

  it('a field count sets the list pill: PQC leaves 8 papers, 5 on the first page and 3 on the next', async () => {
    await open('/');
    const run = screen.getByRole('region', { name: 'This run' });
    fireEvent.click(within(run).getByRole('button', { name: 'PQC: 8 papers' }));
    expect(countLine()).toBe('8 OF 35 PAPERS');
    expect(new URLSearchParams(window.location.search).get('pill.pill')).toBe('PQC');
    expect(rows()).toHaveLength(5);
    expect(rows().every((r) => r.textContent!.includes('PQC'))).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Next entries' }));
    expect(rows()).toHaveLength(3);
  });

  it('links to Analytics and to the Force update workflow', async () => {
    await open('/');
    expect(screen.getByRole('link', { name: 'Charts for every run' }).getAttribute('href')).toBe('/research-digest/analytics/');
    expect(screen.getByRole('link', { name: 'Force update' }).getAttribute('href')).toBe(FORCE_UPDATE);
  });
});

describe('FHE', () => {
  it('tiles All FHE / TFHE / FPGA implementations / TFHE on FPGA filter the list', async () => {
    await open('/fhe/');
    const tiles = ['All FHE', 'TFHE', 'FPGA implementations', 'TFHE on FPGA'];
    const keys = ['all', 'tfhe', 'fpga', 'both'] as const;
    const totals: number[] = [];
    tiles.forEach((label, i) => {
      const tile = screen.getByRole('button', { name: new RegExp(`^\\d+ ${label}$`) });
      const n = Number(tile.querySelector('.rt-tile-n')!.textContent);
      expect(n).toBe(pageItems('FHE', index, TODAY, { fhe: keys[i] }).length);
      fireEvent.click(tile);
      expect(tile.getAttribute('aria-pressed')).toBe('true');
      expect(countLine()).toMatch(new RegExp(` OF ${n} ITEMS$`));
      totals.push(n);
    });
    expect(new Set(totals).size).toBe(4);
    expect(new URLSearchParams(window.location.search).get('fhe')).toBe('both');
  });
});

describe('Topic, Archive, Search, Tools, About', () => {
  it('a topic page shows its field header and its papers', async () => {
    await open('/photonics/');
    const n = index.posts.filter((p) => p.field === 'Photonics').length;
    expect(screen.getByText(`TOPIC / ${n} PAPERS SINCE ${fmtDay(index.runs[0].date).toUpperCase()} ${index.runs[0].date.slice(0, 4)}`)).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'All Photonics papers' })).toBeTruthy();
  });

  it('archive and search count every paper', async () => {
    await open('/archives/');
    expect(screen.getByText(`BROWSE / ${index.posts.length} PAPERS / ${index.runs.length} RUNS`)).toBeTruthy();
    cleanup();
    await open('/search/');
    expect(screen.getByText(`YOU / ALL ${index.posts.length} PAPERS`)).toBeTruthy();
    expect(screen.getByText('Type a keyword, a word from a title, or an author.')).toBeTruthy();
  });

  it('tools list every tool', async () => {
    await open('/resources/');
    expect(screen.getByText(`BROWSE / ${index.tools.length} TOOLS`)).toBeTruthy();
    expect(countLine()).toBe(`${index.tools.length} OF ${index.tools.length} TOOLS`);
  });

  it('about shows the pipeline, the sections and the Force update link', async () => {
    await open('/about/');
    expect(screen.getByRole('heading', { level: 2, name: 'How it runs' })).toBeTruthy();
    expect(screen.getByText('Friday, 12:00')).toBeTruthy();
    expect(screen.getByText('Bookmarks and a reading list, stored in this browser.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Force update' }).getAttribute('href')).toBe(FORCE_UPDATE);
  });
});

describe('Tags', () => {
  it('titles a tag with its tag_names.yml label, else the slug with spaces (R17)', async () => {
    const plain = index.tags.find((t) => t.label === t.tag && t.tag.includes('-'))!;
    expect(index.tags.find((t) => t.tag === 'side-channel')!.label).toBe('Side-Channel Security');
    await open('/tags/');
    const box = screen.getByRole('textbox', { name: 'Search keywords' });
    fireEvent.input(box, { target: { value: 'Side-Channel Security' } });
    expect(rowTitles()).toContain('Side-Channel Security');
    fireEvent.input(box, { target: { value: plain.tag } });
    expect(rowTitles()).toContain(plain.tag.replace(/-/g, ' '));
  });

  it('a tag row opens the archive filtered by that keyword over all dates', async () => {
    await open('/tags/');
    fireEvent.input(screen.getByRole('textbox', { name: 'Search keywords' }), { target: { value: 'Side-Channel Security' } });
    const row = rows().find((r) => r.querySelector('.rt-title')!.textContent === 'Side-Channel Security')!;
    fireEvent.click(within(row).getByRole('link', { name: 'Show these papers in the archive' }));
    await waitFor(() => expect(window.location.pathname).toBe('/research-digest/archives/'));
    const n = index.posts.filter((p) => p.tags.includes('side-channel')).length;
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Archive');
    expect(screen.getByText('Keyword: side channel')).toBeTruthy();
    expect(countLine()).toBe(`${n} OF ${index.posts.length} PAPERS`);
  });
});

describe('My research', () => {
  it('lists every kind from rt_lists, including a deep summary and a tool missing from the data (Task 6 fixture)', async () => {
    const OLD = {
      toread: {
        '/research-digest/posts/x/': { title: 'Paper X', url: '/research-digest/posts/x/', cat: 'PQC', kind: '', tags: ['ml-kem', 'fpga'] },
        'https://github.com/example/tool': { title: 'A tool', url: 'https://github.com/example/tool', cat: 'FHE', kind: 'Tool', tags: [] },
      },
      saved: {
        '/research-digest/summaries/tfhe-deep/': {
          title: 'TFHE deep dive',
          url: '/research-digest/summaries/tfhe-deep/',
          cat: 'FHE',
          kind: 'Deep Summary',
          tags: ['tfhe'],
          note: 'unknown field kept',
        },
      },
    };
    localStorage.setItem(RT_KEY, JSON.stringify(OLD));
    await open('/my-research/');
    expect(rowTitles().sort()).toEqual(['A tool', 'Paper X', 'TFHE deep dive']);
    const groups = [...document.querySelectorAll('.rt-ghead')].map((g) => g.firstElementChild!.textContent);
    expect(groups).toEqual(['Bookmarked', 'To read']);
    const tool = rows().find((r) => r.textContent!.includes('A tool'))!;
    fireEvent.click(within(tool).getByRole('button', { name: 'Remove from reading list' }));
    expect(JSON.parse(localStorage.getItem(RT_KEY)!).toread['https://github.com/example/tool']).toBeUndefined();
    expect(rowTitles()).not.toContain('A tool');
  });
});
