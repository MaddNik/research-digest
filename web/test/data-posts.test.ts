// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildData } from '../scripts/build-data';
import { buildRuns, buildTags, readPosts } from '../scripts/data/posts';
import { FIELDS } from '../src/lib/tokens';
import type { Post, SiteIndex } from '../src/lib/types';

const ROOT = resolve(__dirname, '../..');
const TMP = resolve(__dirname, '../../../../tmp');

describe('real repo posts and runs', () => {
  // The brief's numbers are fixed at the 2026-12-11 run; later weekly runs add posts after it.
  const CUTOFF = '2026-12-11';
  let all: Post[];
  let posts: Post[];
  beforeAll(() => {
    all = readPosts(ROOT);
    posts = all.filter((p) => p.date <= CUTOFF);
  });

  it('reads all posts newest first, the newest run not older than 2026-12-11', () => {
    expect(posts).toHaveLength(764);
    expect(all[0].date >= CUTOFF).toBe(true);
    for (let i = 1; i < all.length; i++) expect(all[i - 1].date >= all[i].date).toBe(true);
  });

  it('derives slug, url and run date from the file name', () => {
    const p = posts.find((x) => x.slug === 'aesop-post-quantum-oblivious-prfs-nist-assumptions');
    expect(p).toBeDefined();
    expect(p!.date).toBe('2026-12-11');
    expect(p!.url).toBe(`/research-digest/posts/${p!.slug}/`);
    expect(p!.field).toBe('PQC');
    expect(p!.tags).toEqual(['oblivious-prf', 'ml-kem', 'garbled-circuits', 'oblivious-transfer']);
    expect(p!.link).toBe('https://eprint.iacr.org/2026/3223');
    expect(p!.desc.startsWith('AESOP is an actively secure')).toBe(true);
  });

  it('gives every post a unique slug and url', () => {
    expect(new Set(all.map((p) => p.slug)).size).toBe(all.length);
    expect(new Set(all.map((p) => p.url)).size).toBe(all.length);
  });

  it('builds 29 weekly runs, oldest first, with exact counts', () => {
    const runs = buildRuns(posts);
    expect(runs).toHaveLength(29);
    const last = runs[runs.length - 1];
    expect(last.date).toBe('2026-12-11');
    expect(last.counts).toEqual({ Photonics: 7, PQC: 8, FHE: 6, Cryptography: 8, 'Hardware Security': 6 });
    const prev = runs[runs.length - 2];
    expect(prev.date).toBe('2026-12-04');
    expect(Object.values(prev.counts).reduce((a, b) => a + b, 0)).toBe(34);
    const totals = Object.fromEntries(FIELDS.map((f) => [f, runs.reduce((a, r) => a + r.counts[f], 0)]));
    expect(totals).toEqual({ Photonics: 181, PQC: 158, FHE: 123, Cryptography: 157, 'Hardware Security': 145 });
    // Four duplicate FHE posts were removed from these runs.
    expect(runs.find((r) => r.date === '2026-08-14')!.counts).toEqual({ Photonics: 7, PQC: 7, FHE: 3, Cryptography: 7, 'Hardware Security': 7 });
    expect(runs.find((r) => r.date === '2026-08-28')!.counts).toEqual({ Photonics: 8, PQC: 8, FHE: 4, Cryptography: 8, 'Hardware Security': 7 });
  });
});

function post(name: string, fm: string, body = 'Body text.'): [string, string] {
  return [name, `---\n${fm}\n---\n\n${body}\n`];
}

const OK = [
  'title: "T"',
  'date: 2026-01-01 08:00:00 +0200',
  'categories: [FHE]',
  'tags: [tfhe, bootstrapping]',
  'link: https://example.org/a',
  'byline: "A et al."',
  'description: "D"',
];

describe('fixture validation', () => {
  let dir: string;
  beforeAll(() => {
    mkdirSync(TMP, { recursive: true });
    dir = mkdtempSync(join(TMP, 'data-posts-'));
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  function repoWith(files: [string, string][]): string {
    const root = mkdtempSync(join(dir, 'repo-'));
    mkdirSync(join(root, '_posts'));
    for (const [n, c] of files) writeFileSync(join(root, '_posts', n), c);
    return root;
  }

  it('throws naming the file when description is missing', () => {
    const root = repoWith([post('2026-01-01-no-desc.md', OK.filter((l) => !l.startsWith('description')).join('\n'))]);
    expect(() => readPosts(root)).toThrow(/2026-01-01-no-desc\.md/);
  });

  it('throws naming the file when the category is outside the five fields', () => {
    const root = repoWith([post('2026-01-01-quantum.md', OK.map((l) => (l.startsWith('categories') ? 'categories: [Quantum]' : l)).join('\n'))]);
    expect(() => readPosts(root)).toThrow(/2026-01-01-quantum\.md/);
  });

  for (const key of ['title', 'tags', 'byline', 'link']) {
    it(`throws naming the file when ${key} is missing`, () => {
      const name = `2026-01-01-no-${key}.md`;
      const root = repoWith([post(name, OK.filter((l) => !l.startsWith(key)).join('\n'))]);
      expect(() => readPosts(root)).toThrow(new RegExp(name.replace('.', '\\.')));
    });
  }

  for (const link of ['javascript:alert(1)', 'ftp://example.org/a', 'example.org/a', 'data:text/html,x']) {
    it(`throws naming the file and link when link is ${link}`, () => {
      const root = repoWith([post('2026-01-01-bad-link.md', OK.map((l) => (l.startsWith('link') ? 'link: "' + link + '"' : l)).join('\n'))]);
      expect(() => readPosts(root)).toThrow(/2026-01-01-bad-link\.md.*link.*http/);
    });
  }

  it('accepts http and https links', () => {
    const root = repoWith([post('2026-01-01-http.md', OK.map((l) => (l.startsWith('link') ? 'link: http://example.org/a' : l)).join('\n'))]);
    expect(readPosts(root)[0].link).toBe('http://example.org/a');
  });

  it('computes tag stats: count, majority field, last run, last 4 runs vs the 4 before', () => {
    const files: [string, string][] = [];
    // 9 weekly runs, one post each; tag x in every run (5 FHE, 4 PQC), tag y only in the first run (outside both windows).
    const dates = ['2026-01-01', '2026-01-08', '2026-01-15', '2026-01-22', '2026-01-29', '2026-02-05', '2026-02-12', '2026-02-19', '2026-02-26'];
    dates.forEach((d, i) => {
      const cat = i < 5 ? 'FHE' : 'PQC';
      files.push(post(`${d}-p${i}.md`, OK.map((l) => (l.startsWith('categories') ? `categories: [${cat}]` : l.startsWith('tags') ? `tags: [x${i === 0 ? ', y' : ''}]` : l)).join('\n')));
    });
    const posts = readPosts(repoWith(files));
    const runs = buildRuns(posts);
    const tags = buildTags(posts, runs, { x: 'Ex' });
    const x = tags.find((t) => t.tag === 'x')!;
    expect(x.label).toBe('Ex');
    expect(x.count).toBe(9);
    expect(x.field).toBe('FHE');
    expect(x.last).toBe('2026-02-26');
    expect(x.recent).toBe(4);
    expect(x.before).toBe(4);
    const y = tags.find((t) => t.tag === 'y')!;
    expect(y.label).toBe('y');
    expect(y).toMatchObject({ count: 1, last: '2026-01-01', recent: 0, before: 0 });
    expect(tags[0].tag).toBe('x');
  });

  it('buildData reports slugs renamed because a newer post shares them', () => {
    const root = repoWith([post('2026-01-01-same.md', OK.join('\n')), post('2026-01-08-same.md', OK.join('\n'))]);
    const { index, renamed } = buildData(root, join(root, 'out'));
    expect(renamed).toEqual(['same-2026-01-01']);
    expect(index.posts.map((p) => p.slug)).toEqual(['same', 'same-2026-01-01']);
    // The newest post keeps the slug; the older one gets <slug>-<date>.
    expect(index.posts.map((p) => [p.date, p.url])).toEqual([
      ['2026-01-08', '/research-digest/posts/same/'],
      ['2026-01-01', '/research-digest/posts/same-2026-01-01/'],
    ]);
    expect(Object.keys(JSON.parse(readFileSync(join(root, 'out', 'data', 'bodies', '2026-01-01.json'), 'utf8')))).toEqual(['same-2026-01-01']);
  });

  it('buildData writes index.json and per-run body files', () => {
    const root = repoWith([
      post('2026-01-01-a.md', OK.join('\n'), 'First para.\n\nSecond para.'),
      post('2026-01-08-b.md', OK.join('\n')),
    ]);
    mkdirSync(join(root, '_data'));
    writeFileSync(join(root, '_data', 'tag_names.yml'), 'tfhe: TFHE\n');
    const out = join(root, 'out');
    expect(buildData(root, out).renamed).toEqual([]);
    const index = JSON.parse(readFileSync(join(out, 'data', 'index.json'), 'utf8')) as SiteIndex;
    expect(index.posts.map((p) => p.slug)).toEqual(['b', 'a']);
    expect(index.posts[0]).not.toHaveProperty('body');
    expect(index.runs.map((r) => r.date)).toEqual(['2026-01-01', '2026-01-08']);
    expect(index.tags.find((t) => t.tag === 'tfhe')!.label).toBe('TFHE');
    expect(index).toMatchObject({ confs: [], sums: [], tools: [], tfhe: [] });
    expect(Number.isNaN(Date.parse(index.builtAt))).toBe(false);
    const bodies = JSON.parse(readFileSync(join(out, 'data', 'bodies', '2026-01-01.json'), 'utf8'));
    expect(bodies).toEqual({ a: '<p>First para.</p>\n<p>Second para.</p>\n' });
  });
});
