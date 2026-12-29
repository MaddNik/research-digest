/**
 * Task 13: a real build in the project tmp folder (vite build, build-data, build-routes), then the route
 * shells, old Chirpy URL stubs, feed, sitemap, 404 shell, vault copy, link check and the retiring service
 * worker are checked on that dist. The app side (paper not found, redirect targets) runs on the harness.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { act, screen } from '@testing-library/preact';
import { parse } from 'node-html-parser';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { buildData } from '../scripts/build-data';
import { buildRoutes, chirpySlug, feed, SITE_URL, stub, withTitle } from '../scripts/build-routes';
import { checkLinks } from '../scripts/check-links';
import { archiveTagHref, ROUTES, SITE_OWNER } from '../src/routes';
import type { SiteIndex } from '../src/lib/types';
import { index as harnessIndex, installSiteHooks, open, rows } from './siteHarness';

/** Time limit in ms for a check that reads every page of the site, about 4 s on a laptop and more with each run. */
const WHOLE_SITE = 30_000;
const WEB = resolve(__dirname, '..');
const ROOT = resolve(WEB, '..');
const DIST = resolve(ROOT, '../../tmp/routes-test-dist');
const BASE = '/research-digest/';

let built: SiteIndex;
const read = (rel: string) => readFileSync(join(DIST, rel), 'utf8');
const latest = () => built.runs[built.runs.length - 1].date;

/** The redirect target of a stub: meta refresh, script and visible link must agree. */
function stubTarget(rel: string): string {
  const html = read(rel);
  const doc = parse(html);
  const refresh = doc.querySelector('meta[http-equiv="refresh"]')!.getAttribute('content')!;
  const url = refresh.replace(/^0;\s*url=/, '');
  expect(html).toContain('location.replace(' + JSON.stringify(url) + ')');
  expect(doc.querySelectorAll('a').map((a) => a.getAttribute('href'))).toContain(url);
  return url;
}

beforeAll(() => {
  const vite = spawnSync(process.execPath, [join(WEB, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', DIST, '--emptyOutDir', '--logLevel', 'error'], {
    cwd: WEB,
    encoding: 'utf8',
  });
  expect(vite.status, vite.stderr).toBe(0);
  built = buildData(ROOT, DIST).index;
  buildRoutes(DIST, built, ROOT);
}, 180_000);

describe('build-routes on a built dist', () => {
  it('writes one /posts/<slug>/ stub per post, one per file in _posts', () => {
    const stubs = readdirSync(join(DIST, 'posts')).filter((d) => existsSync(join(DIST, 'posts', d, 'index.html')));
    const files = readdirSync(join(ROOT, '_posts')).filter((f) => f.endsWith('.md'));
    expect(stubs.length).toBe(built.posts.length);
    expect(stubs.length).toBe(files.length);
  });

  it('sends a post outside the latest run to the archive over all dates with its panel', () => {
    const post = built.posts.find((p) => p.date < latest())!;
    expect(stubTarget(`posts/${post.slug}/index.html`)).toBe(`${BASE}archives/?pre=all&paper=${post.slug}`);
  });

  it('sends a post of the latest run to Home with its panel', () => {
    const post = built.posts.find((p) => p.date === latest())!;
    expect(stubTarget(`posts/${post.slug}/index.html`)).toBe(`${BASE}?paper=${post.slug}`);
  });

  it('gives each stub the title, description, canonical and Open Graph tags of its post', () => {
    const post = built.posts.find((p) => /["&<>]/.test(p.title + p.desc)) ?? built.posts[0];
    const doc = parse(read(`posts/${post.slug}/index.html`));
    const url = `${SITE_URL}posts/${post.slug}/`;
    expect(doc.querySelector('title')!.text).toBe(`${post.title} | Research tracker`);
    expect(doc.querySelector('meta[name="description"]')!.getAttribute('content')).toBe(post.desc);
    expect(doc.querySelector('link[rel="canonical"]')!.getAttribute('href')).toBe(url);
    expect(doc.querySelector('meta[property="og:title"]')!.getAttribute('content')).toBe(post.title);
    expect(doc.querySelector('meta[property="og:description"]')!.getAttribute('content')).toBe(post.desc);
    expect(doc.querySelector('meta[property="og:url"]')!.getAttribute('content')).toBe(url);
  });

  it('maps every tag to the archive filtered to it, at the Chirpy tag path', () => {
    expect(chirpySlug('tls-1.3')).toBe('tls-1-3');
    for (const t of built.tags) expect(stubTarget(`tags/${chirpySlug(t.tag)}/index.html`)).toBe(archiveTagHref(t.tag));
    for (const [variant, tag] of Object.entries(built.tagAliases)) expect(stubTarget(`tags/${chirpySlug(variant)}/index.html`)).toBe(archiveTagHref(tag));
    const paths = new Set([...built.tags.map((t) => t.tag), ...Object.keys(built.tagAliases)].map(chirpySlug));
    expect(readdirSync(join(DIST, 'tags')).filter((d) => d !== 'index.html').length).toBe(paths.size);
  });

  it('maps every category to its topic page and every old page<N> to the archive', () => {
    const want: Record<string, string> = { photonics: 'photonics', pqc: 'pqc', fhe: 'fhe', cryptography: 'cryptography', 'hardware-security': 'hardware-security' };
    for (const [cat, path] of Object.entries(want)) expect(stubTarget(`categories/${cat}/index.html`)).toBe(`${BASE}${path}/`);
    const last = Math.ceil(built.posts.length / 10);
    for (let n = 2; n <= last; n++) expect(stubTarget(`page${n}/index.html`)).toBe(`${BASE}archives/`);
    expect(existsSync(join(DIST, `page${last + 1}`))).toBe(false);
    expect(existsSync(join(DIST, 'page1'))).toBe(false);
    expect(stubTarget('categories/index.html')).toBe(BASE);
  });

  it('writes the app shell for every route, every reader and 404.html, with the reader assets and the vault', () => {
    const shell = read('index.html');
    expect(shell).toMatch(/<script type="module"[^>]*src="\/research-digest\/assets\/index-[^"]+\.js"/);
    for (const r of ROUTES.filter((r) => !r.path.includes(':'))) expect(existsSync(join(DIST, r.path, 'index.html')), r.path).toBe(true);
    expect(read('analytics/index.html')).toContain('<title>Analytics | Research tracker</title>');
    for (const s of built.sums) {
      expect(read(`summaries/${s.slug}/index.html`)).toContain(`<title>${s.title.replace(/&/g, '&amp;').replace(/</g, '&lt;')} | Research tracker</title>`);
      const assets = join(ROOT, 'summaries', s.slug, 'assets');
      if (existsSync(assets)) expect(readdirSync(join(DIST, 'summaries', s.slug, 'assets')).sort()).toEqual(readdirSync(assets).sort());
    }
    expect(read('404.html')).toBe(shell);
    expect(read('vault/index.html')).toBe(readFileSync(join(ROOT, 'vault/index.html'), 'utf8'));
    expect(read('vault/fpga-tfhe-plan/index.html')).toBe(readFileSync(join(ROOT, 'vault/fpga-tfhe-plan/index.html'), 'utf8'));
  });

  it('writes an Atom feed of the latest run and the 30 days before it, newest first', () => {
    const xml = new DOMParser().parseFromString(read('feed.xml'), 'application/xml');
    expect(xml.getElementsByTagName('parsererror').length).toBe(0);
    expect(xml.documentElement.namespaceURI).toBe('http://www.w3.org/2005/Atom');
    const author = [...xml.documentElement.children].find((c) => c.tagName === 'author')!;
    expect(author.getElementsByTagName('name')[0].textContent).toBe(SITE_OWNER);
    expect(SITE_OWNER).toBe('Nikshipth Maddugaru');
    const entries = [...xml.getElementsByTagName('entry')];
    const from = new Date(Date.parse(latest() + 'T00:00:00Z') - 30 * 86_400_000).toISOString().slice(0, 10);
    expect(entries.length).toBeGreaterThanOrEqual(35);
    expect(entries.length).toBe(built.posts.filter((p) => p.date >= from).length);
    const dates = entries.map((e) => e.getElementsByTagName('published')[0].textContent!.slice(0, 10));
    expect(dates[0]).toBe(latest());
    expect([...dates].sort().reverse()).toEqual(dates);
    for (const e of entries) {
      const link = e.getElementsByTagName('link')[0].getAttribute('href')!;
      expect(link).toMatch(new RegExp('^' + SITE_URL + 'posts/[^/]+/$'));
      expect(e.getElementsByTagName('id')[0].textContent).toBe(link);
      expect(existsSync(join(DIST, link.slice(SITE_URL.length), 'index.html'))).toBe(true);
    }
  });

  it('writes a sitemap with every route, every reader and every post stub', () => {
    const xml = new DOMParser().parseFromString(read('sitemap.xml'), 'application/xml');
    expect(xml.getElementsByTagName('parsererror').length).toBe(0);
    const locs = [...xml.getElementsByTagName('loc')].map((l) => l.textContent!);
    const routes = ROUTES.filter((r) => !r.path.includes(':')).map((r) => SITE_URL + r.path.slice(1));
    const readers = built.sums.map((s) => `${SITE_URL}summaries/${s.slug}/`);
    const posts = built.posts.map((p) => `${SITE_URL}posts/${p.slug}/`);
    expect(locs.sort()).toEqual([...routes, ...readers, ...posts].sort());
  });

  it('finds no broken internal link in the dist', () => {
    expect(checkLinks(DIST)).toEqual([]);
  }, WHOLE_SITE);

  it('lists a planted broken link, a missing image and a target outside the base', () => {
    const dir = join(DIST, 'zz-planted');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), '<a href="/research-digest/no-such-page/?x=1#y">x</a><img src="missing.png"><a href="/elsewhere/">e</a><a href="#top">t</a><a href="https://example.org/">ok</a>');
    try {
      const broken = checkLinks(DIST);
      expect(broken).toHaveLength(3);
      expect(broken.join('\n')).toContain('/research-digest/no-such-page/');
      expect(broken.join('\n')).toContain('/research-digest/zz-planted/missing.png');
      expect(broken.join('\n')).toContain('/elsewhere/');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, WHOLE_SITE);
});

describe('sw.min.js at the old Chirpy worker path', () => {
  it('skips waiting, deletes only caches holding a request under its scope, unregisters, reloads open pages once and never handles fetch', async () => {
    const code = read('sw.min.js');
    const on: Record<string, (e: unknown) => void> = {};
    const client = { url: 'https://maddnik.github.io/research-digest/tags/', navigate: vi.fn(() => Promise.resolve()) };
    const SCOPE = 'https://maddnik.github.io/research-digest/';
    // Cache Storage is per origin: other Pages projects on maddnik.github.io keep their caches.
    const stored: Record<string, string[]> = {
      'chirpy-a': ['https://cdn.jsdelivr.net/x.js', SCOPE + 'posts/a/'],
      'chirpy-b': [SCOPE],
      'other-project': ['https://maddnik.github.io/other-project/', 'https://maddnik.github.io/research-digest-old/x'],
      empty: [],
    };
    const self = {
      addEventListener: (t: string, f: (e: unknown) => void) => (on[t] = f),
      skipWaiting: vi.fn(() => Promise.resolve()),
      caches: {
        keys: vi.fn(() => Promise.resolve([...Object.keys(stored), 'broken'])),
        open: vi.fn((key: string) =>
          key === 'broken' ? Promise.reject(new Error('gone')) : Promise.resolve({ keys: () => Promise.resolve(stored[key].map((url) => ({ url }))) }),
        ),
        delete: vi.fn((_key: string) => Promise.resolve(true)),
      },
      registration: { scope: SCOPE, unregister: vi.fn(() => Promise.resolve(true)) },
      clients: { matchAll: vi.fn(() => Promise.resolve([client])) },
    };
    new Function('self', code)(self);
    expect(Object.keys(on).sort()).toEqual(['activate', 'install']);
    let wait: Promise<unknown> = Promise.resolve();
    const ev = { waitUntil: (p: Promise<unknown>) => (wait = p) };
    on.install(ev);
    await wait;
    expect(self.skipWaiting).toHaveBeenCalled();
    on.activate(ev);
    await wait;
    expect(self.caches.delete.mock.calls.map((c) => c[0])).toEqual(['chirpy-a', 'chirpy-b']);
    expect(self.registration.unregister).toHaveBeenCalledTimes(1);
    expect(self.clients.matchAll).toHaveBeenCalledWith({ type: 'window' });
    expect(client.navigate).toHaveBeenCalledWith(client.url);
  });
});

describe('the app at the stub targets', () => {
  installSiteHooks();
  const older = harnessIndex.posts.find((p) => p.date < harnessIndex.runs[harnessIndex.runs.length - 1].date)!;

  it('shows "Paper not found" on Home for an unknown ?paper=', async () => {
    await open('/?paper=no-such-paper');
    expect(await screen.findByText('Paper not found')).toBeTruthy();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('opens Home with the note for an unknown /posts/<slug>/ (served by 404.html)', async () => {
    await open('/posts/no-such-paper/');
    expect(window.location.pathname).toBe(BASE);
    expect(window.location.search).toBe('?paper=no-such-paper');
    expect(await screen.findByText('Paper not found')).toBeTruthy();
  });

  it('sends an old /tags/<tag>/ without a stub (served by 404.html) to an archive search for the tag words', async () => {
    await open('/tags/strassen-algorithm/');
    expect(window.location.pathname).toBe(`${BASE}archives/`);
    expect(new URLSearchParams(window.location.search).get('q')).toBe('strassen algorithm');
    expect(new URLSearchParams(window.location.search).get('pre')).toBe('all');
    expect(screen.queryByText('Page not found')).toBeNull();
  });

  it('opens an older paper from its archive URL with the paper panel', async () => {
    await open(`/archives/?pre=all&paper=${older.slug}`);
    await act(async () => {});
    expect(screen.getByRole('dialog').textContent).toContain(older.title);
    expect(screen.queryByText('Paper not found')).toBeNull();
  });

  it('lists the papers of an old tag URL target', async () => {
    const tag = older.tags[0];
    await open(archiveTagHref(tag).slice(BASE.length - 1));
    expect(rows().length).toBeGreaterThan(0);
  });
});

describe('escaping in stubs, feed and route shells (synthetic data)', () => {
  const TITLE = 'A "B" & <C>';
  const DESC = 'one\u0001two\u000Bthree\u001Ffour & <five>';
  const post = { slug: 'x-y', url: BASE + 'posts/x-y/', title: TITLE, date: '2026-12-11', field: 'PQC' as const, tags: ['t'], link: 'https://example.org/', byline: 'B', desc: DESC };
  const index = { posts: [post], runs: [{ date: '2026-12-11', counts: {} }], tags: [], confs: [], sums: [], tools: [], tfhe: [], builtAt: '2026-12-21T00:00:00Z' } as unknown as SiteIndex;

  it('stub(): the title and description read back as written, with control characters stripped', () => {
    const html = stub('/research-digest/?paper=x-y', { title: TITLE, desc: DESC, path: 'posts/x-y/' });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    expect(doc.title).toBe(`${TITLE} | Research tracker`);
    expect(doc.querySelector('meta[name="description"]')!.getAttribute('content')).toBe('onetwothreefour & <five>');
    expect(doc.querySelector('meta[property="og:title"]')!.getAttribute('content')).toBe(TITLE);
    expect(doc.querySelector('body a')!.textContent).toBe(TITLE);
  });

  it('feed(): well-formed XML, the title and summary read back, control characters stripped', () => {
    const xml = new DOMParser().parseFromString(feed(index), 'application/xml');
    expect(xml.querySelector('parsererror')).toBeNull();
    expect(xml.querySelector('entry > title')!.textContent).toBe(TITLE);
    expect(xml.querySelector('entry > summary')!.textContent).toBe('onetwothreefour & <five>');
  });

  it('withTitle(): titles holding $& or $\' are written literally', () => {
    const shell = '<head><title>Research tracker</title></head>';
    expect(withTitle(shell, "C$&D $' E $1")).toBe("<head><title>C$&amp;D $' E $1</title></head>");
  });
});

describe('one site base constant', () => {
  it('vite.config.ts, routes.ts, posts.ts and summaries.ts take the base from src/lib/base.ts and write no literal of it', async () => {
    const { BASE: base } = await import('../src/lib/base');
    expect(base).toBe('/research-digest/');
    expect(BASE).toBe(base);
    for (const rel of ['vite.config.ts', 'src/routes.ts', 'scripts/data/posts.ts', 'scripts/data/summaries.ts']) {
      const code = readFileSync(join(WEB, rel), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(code, rel).toMatch(/import \{[^}]*\bBASE\b[^}]*\} from '[./]*(src\/)?lib\/base'/);
      expect(code, rel).not.toMatch(/['"`]\/research-digest/);
    }
  });
});

describe('feed with no runs', () => {
  const empty = { posts: [], runs: [], tags: [], confs: [], sums: [], tools: [], tfhe: [], builtAt: '2026-12-21T09:30:00Z' } as unknown as SiteIndex;
  const updated = (xml: string) => new DOMParser().parseFromString(xml, 'application/xml').querySelector('feed > updated')!.textContent;

  it('falls back to the build date, never an empty <updated>', () => {
    const xml = feed(empty);
    expect(xml).not.toContain('<updated>T00:00:00Z</updated>');
    expect(updated(xml)).toBe('2026-12-21T09:30:00Z');
  });

  it('uses the newest post date when there are posts but no runs', () => {
    const p = (slug: string, date: string) => ({ slug, url: '', title: slug, date, field: 'PQC', tags: ['t'], link: 'https://e.org/', byline: 'B', desc: 'D' });
    expect(updated(feed({ ...empty, posts: [p('a', '2026-11-01'), p('b', '2026-12-04')] } as unknown as SiteIndex))).toBe('2026-12-04T00:00:00Z');
  });
});
