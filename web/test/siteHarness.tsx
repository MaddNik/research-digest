/**
 * Shared setup of the page tests: the site index read from the repository up to a fixed run (conferences from
 * the fixed fixture, see confFixture.ts), a stubbed
 * `fetch` for data/index.json and data/summaries/<slug>.json, a pinned clock, clean bookmarks per test, and helpers to open a route.
 */
import { resolve } from 'node:path';
import { act, cleanup, render, screen } from '@testing-library/preact';
import { afterAll, afterEach, beforeAll, beforeEach, expect, vi } from 'vitest';
import { readTagNames } from '../scripts/build-data';
import { buildRuns, readPosts } from '../scripts/data/posts';
import { readTfhe, readTools } from '../scripts/data/resources';
import { readStory } from '../scripts/data/story';
import { parseSummary, readSummaries, summaryHtml } from '../scripts/data/summaries';
import { App } from '../src/App';
import { _resetListsMemory } from '../src/lib/bookmarks';
import { loadSiteIndex } from '../src/lib/data';
import { buildTags } from '../src/lib/tags';
import type { SiteIndex, SummaryDoc } from '../src/lib/types';
import { fixtureConferences } from './confFixture';
import { stubScrollTo } from './scrollStub';

const ROOT = resolve(__dirname, '../..');
// Data moves weekly: pin the numbers to posts up to the 2026-12-11 run, seen on 2026-12-21.
export const CUTOFF = '2026-12-11';
export const TODAY = '2026-12-21';

function buildIndex(): SiteIndex {
  const posts = readPosts(ROOT).filter((p) => p.date <= CUTOFF);
  const runs = buildRuns(posts);
  return {
    posts,
    runs,
    tags: buildTags(posts, runs, readTagNames(ROOT)),
    tagAliases: {},
    confs: fixtureConferences(),
    sums: readSummaries(ROOT).filter((s) => s.date <= CUTOFF),
    tools: readTools(ROOT),
    tfhe: readTfhe(ROOT),
    builtAt: '2026-12-21T00:00:00Z',
  };
}

/** The site index of the tests, read once when the module loads. */
export const index: SiteIndex = buildIndex();

const docs = new Map<string, SummaryDoc>();
/** data/summaries/<slug>.json as build-data writes it, parsed from the repository on first use. */
export function summaryDoc(slug: string): SummaryDoc {
  if (!docs.has(slug)) {
    const doc = parseSummary(summaryHtml(ROOT, slug), slug, { root: ROOT });
    doc.story = readStory(ROOT, doc, `/research-digest/summaries/${slug}/`);
    docs.set(slug, doc);
  }
  return docs.get(slug)!;
}

/** The stubbed fetch: data/index.json and data/summaries/<slug>.json for listed slugs; anything else is a 404. */
async function fakeFetch(url: string): Promise<Response> {
  const u = String(url);
  if (u.endsWith('data/index.json')) return new Response(JSON.stringify(index));
  const sum = /data\/summaries\/([^/]+)\.json$/.exec(u);
  if (sum && index.sums.some((s) => s.slug === sum[1])) return new Response(JSON.stringify(summaryDoc(sum[1])));
  return new Response('not found', { status: 404 });
}

/** Registers the shared hooks; call once at the top of a test file. */
export function installSiteHooks(): void {
  stubScrollTo();
  beforeAll(() => {
    vi.stubGlobal('fetch', vi.fn(fakeFetch));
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
}

/** Renders the app at `path` (under the base) and waits until the page has the index. */
export async function open(path: string): Promise<void> {
  window.history.replaceState(null, '', '/research-digest' + path);
  // Inside act, so the page that mounts when the index arrives has run its effects (list subscriptions) before the test acts.
  render(<App />);
  await act(async () => {
    await loadSiteIndex();
  });
  expect(document.querySelector('[data-page-ready]')).toBeTruthy();
}

export const countLine = () => screen.getByText(/^\d+ OF \d+ [A-Z]+$/).textContent!;
export const rows = () => [...document.querySelectorAll('article.rt-row')] as HTMLElement[];
export const rowTitles = () => rows().map((a) => a.querySelector('.rt-title')!.textContent);
