/**
 * Shared setup of the page tests: the site index read from the repository up to a fixed run, a stubbed
 * `fetch` for data/index.json, a pinned clock, clean bookmarks per test, and helpers to open a route.
 */
import { resolve } from 'node:path';
import { act, cleanup, render, screen } from '@testing-library/preact';
import { afterAll, afterEach, beforeAll, beforeEach, expect, vi } from 'vitest';
import { readTagNames } from '../scripts/build-data';
import { readConferences } from '../scripts/data/conferences';
import { buildRuns, readPosts } from '../scripts/data/posts';
import { readTfhe, readTools } from '../scripts/data/resources';
import { readSummaries } from '../scripts/data/summaries';
import { App } from '../src/App';
import { _resetListsMemory } from '../src/lib/bookmarks';
import { loadSiteIndex } from '../src/lib/data';
import { buildTags } from '../src/lib/tags';
import type { SiteIndex } from '../src/lib/types';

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
    confs: readConferences(ROOT),
    sums: readSummaries(ROOT).filter((s) => s.date <= CUTOFF),
    tools: readTools(ROOT),
    tfhe: readTfhe(ROOT),
    builtAt: '2026-12-21T00:00:00Z',
  };
}

/** The site index of the tests, read once when the module loads. */
export const index: SiteIndex = buildIndex();

/** Registers the shared hooks; call once at the top of a test file. */
export function installSiteHooks(): void {
  beforeAll(() => {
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
