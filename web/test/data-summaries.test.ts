// @vitest-environment node
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildData } from '../scripts/build-data';
import { groupOf, parseSummary, readSummaries, summaryHtml, type MathStats } from '../scripts/data/summaries';
import type { Summary, SummaryDoc } from '../src/lib/types';

const ROOT = resolve(__dirname, '../..');
const TMP = resolve(__dirname, '../../../../tmp');
const PHAT = 'phat-photonic-accelerator-for-tfhe-2026-09-10';
const text = (d: SummaryDoc) => d.sections.map((s) => s.html).join('\n').replace(/<[^>]*>/g, '');

describe('summary rows from _data/summaries.yml', () => {
  let sums: Summary[];
  beforeAll(() => {
    sums = readSummaries(ROOT);
  });

  it('reads at least 43 rows with url, desc, group, publisher and tags', () => {
    expect(sums.length).toBeGreaterThanOrEqual(43);
    const p = sums.find((s) => s.slug === PHAT)!;
    expect(p).toMatchObject({
      title: 'PHAT: PHotonic Accelerator for TFHE',
      date: '2026-09-10',
      group: 'FHE',
      sourceUrl: 'https://arxiv.org/abs/2609.11613',
      desc: 'arXiv · September 2026',
      publisher: 'arXiv',
      url: `/research-digest/summaries/${PHAT}/`,
    });
    expect(p.tags).toContain('TFHE');
  });

  it('groups like the mockup grpSum, first match wins', () => {
    expect(groupOf('Fhe Multikey', [])).toBe('FHE');
    expect(groupOf('Misc', ['ML-KEM'])).toBe('PQC');
    expect(groupOf('Pqc Ai Hardware Accelerator', [])).toBe('PQC');
    expect(groupOf('Side-channel Attacks', [])).toBe('Hardware security');
    expect(groupOf('Symmetric', ['AES'])).toBe('Cryptography');
    expect(groupOf('Machine Learning', ['transformer'])).toBe('Other');
    expect(groupOf('Pqc Torus Ntru Kem', ['NTRU', 'KEM'])).toBe('PQC');
    expect(groupOf('Secret Sharing', ['homomorphic secret sharing', 'point function'])).toBe('Cryptography');
    expect(groupOf('Concepts', ['homomorphic encryption'])).toBe('FHE');
  });
});

describe('real summary documents', () => {
  const docs = new Map<string, SummaryDoc>();
  const stats: MathStats = { formulas: 0, failed: 0 };
  beforeAll(() => {
    for (const s of readSummaries(ROOT)) docs.set(s.slug, parseSummary(summaryHtml(ROOT, s.slug), s.slug, { root: ROOT, stats }));
  }, 300_000);

  it('parses every published summary, at least 43, each with a section', () => {
    expect(docs.size).toBeGreaterThanOrEqual(43);
    for (const [slug, d] of docs) {
      expect(d.slug).toBe(slug);
      expect(d.title.length, slug).toBeGreaterThan(0);
      expect(d.sections.length, slug).toBeGreaterThanOrEqual(1);
      expect(d.counts.sections).toBe(d.sections.length);
    }
  });

  it('keeps the PHAT tables, title and meta', () => {
    const d = docs.get(PHAT)!;
    expect(d.counts.tables).toBe(4);
    expect(d.title).toBe('PHAT: PHotonic Accelerator for TFHE');
    expect(d.meta).toBe('arXiv · September 2026');
    expect(d.sections[0]).toMatchObject({ heading: 'Overview' });
  });

  it('emits no script, style or inline style, and only allowed tags', () => {
    const allowed = new Set(
      'h2 h3 h4 p ul ol li table thead tbody tr th td figure figcaption img a em strong code pre blockquote sub sup span div'.split(' '),
    );
    for (const [slug, d] of docs) {
      const all = d.meta + d.sections.map((s) => s.heading + s.html).join('');
      expect(all, slug).not.toMatch(/<script|<style|style=/i);
      // Tags outside the inline SVG maths.
      let outside = all;
      for (let prev = ''; prev !== outside; ) (prev = outside), (outside = outside.replace(/<svg\b(?:(?!<svg\b)[\s\S])*?<\/svg>/g, ''));
      for (const m of outside.matchAll(/<([a-z0-9]+)/gi)) expect(allowed.has(m[1].toLowerCase()), `${slug}: <${m[1]}>`).toBe(true);
    }
  });

  it('renders maths to SVG and leaves no TeX delimiters', () => {
    const html = docs.get(PHAT)!.sections.map((s) => s.html).join('');
    expect(html).toContain('<svg');
    expect(html).not.toContain('\\(');
    expect(html).not.toContain('$$');
    expect(html).toContain('<div class="math-display">');
    expect(stats.formulas).toBeGreaterThan(1000);
    expect(stats.failed).toBe(0);
  });

  it('defines every glyph a document refers to and leaks no maths placeholder', () => {
    for (const [slug, d] of docs) {
      const html = d.sections.map((s) => s.html).join('');
      for (const m of html.matchAll(/xlink:href="#([^"]+)"/g)) expect(d.mathDefs, slug).toContain(`<path id="${m[1]}" d="`);
      expect(JSON.stringify(d), slug).not.toMatch(/[\uE000\uE001]/);
    }
    expect(docs.get(PHAT)!.mathDefs).toMatch(/^<svg class="math-defs" width="0" height="0" aria-hidden="true"><defs><path id="MJX-/);
  });

  it('renders maths in h2 headings and keeps plain-text ids', () => {
    const d = docs.get('sub-cubic-homomorphic-matrix-multiplication-self-dual-normal-bases-2026-08-13')!;
    const sec = d.sections.find((x) => x.heading.startsWith('Lower Bound'))!;
    expect(sec.heading).toMatch(/^Lower Bound: Monomial Embeddings Need <span class="math"[^>]*><svg /);
    expect(sec.id).toBe('lower-bound-monomial-embeddings-need-widetilde-omega-n-3');
    const md = docs.get('multi-diagonal-truncated-differentials-reduced-round-aes-2026-08-12')!;
    expect(md.sections.some((x) => x.heading.includes('Exactly-<em>i</em>'))).toBe(true);
  });

  it('keeps text after a raw < inside maths', () => {
    expect(text(docs.get('bootstrapping-internals-pbs-blind-rotation-2026-06-25')!)).toContain('polynomials with torus coefficients');
    expect(text(docs.get('multi-key-fhe-almost-as-fast-as-single-key-fhe-2026-09-26')!)).toContain('off-diagonal terms');
    // `$70 < t < 10^4$</li>`: a raw < followed closely by a block end is still maths.
    expect(text(docs.get('distributed-point-functions-and-function-secret-sharing-2026-08-03')!)).not.toContain('$70');
  });

  it('points figures at the assets folder', () => {
    const phat = docs.get(PHAT)!.sections.map((s) => s.html).join('');
    expect(phat).toContain(`<img src="/research-digest/summaries/${PHAT}/assets/figure_000.jpeg" alt="">`);
    for (const [slug, d] of docs) expect(d.sections.map((s) => s.html).join(''), slug).not.toContain('src="data:');
  });

  it('gives sections and headings unique ids', () => {
    for (const [slug, d] of docs) {
      const ids = [...d.sections.map((s) => s.id), ...d.sections.flatMap((s) => [...s.html.matchAll(/<h[34] id="([^"]+)"/g)].map((m) => m[1]))];
      expect(new Set(ids).size, slug).toBe(ids.length);
    }
  });
});

describe('parseSummary on a synthetic page', () => {
  const page = (body: string) =>
    `<html><head><style>p{}</style></head><body><div id="rt-bar"><a href="/x">Back</a></div><main class="doc">` +
    `<header><h1>T &amp; U</h1><p class="meta">Pub · 2026 &middot; <a href="https://e.org">full view &#8599;</a></p></header>` +
    `${body}</main><script>var $a = 1;</script></body></html>`;

  it('keeps an escaped tag in a heading as text', () => {
    const d = parseSummary(page('<section><h2>Exactly-&lt;i&gt;i&lt;/i&gt;</h2><p>Body</p></section>'), 's');
    expect(d.sections[0].heading).toBe('Exactly-&lt;i&gt;i&lt;/i&gt;');
  });

  it('turns content before the first h2 into an Overview section', () => {
    const d = parseSummary(page('<p>Intro <b>bold</b> <i>it</i></p><section><h2>Method</h2><p>Body</p></section>'), 's');
    expect(d.title).toBe('T & U');
    expect(d.meta).toBe('Pub · 2026');
    expect(d.sections).toEqual([
      { id: 'overview', heading: 'Overview', html: '<p>Intro <strong>bold</strong> <em>it</em></p>', words: 3 },
      { id: 'method', heading: 'Method', html: '<p>Body</p>', words: 1 },
    ]);
  });

  it('skips an empty intro and strips attributes', () => {
    const d = parseSummary(
      page(
        '<p> </p><section><h2 class="x">A</h2><p style="color:red" onclick="x()">' +
          '<a href="https://e.org/p" target="_self">ext</a> <a href="/research-digest/tags/">int</a></p>' +
          '<table border="1"><tr><td colspan="2" style="x">c</td></tr></table>' +
          '<figure><img src="assets/f.png" alt="F" width="3"></figure><h3>Sub</h3><h3>Sub</h3></section>',
      ),
      'slug-1',
    );
    expect(d.sections).toHaveLength(1);
    expect(d.sections[0].html).toBe(
      '<p><a href="https://e.org/p" rel="noopener" target="_blank">ext</a> <a href="/research-digest/tags/">int</a></p>' +
        '<table><tr><td colspan="2">c</td></tr></table>' +
        '<figure><img src="/research-digest/summaries/slug-1/assets/f.png" alt="F"></figure><h3 id="sub">Sub</h3><h3 id="sub-2">Sub</h3>',
    );
    expect(d.counts).toEqual({ tables: 1, figures: 1, sections: 1 });
  });

  it('renders inline and display maths, keeps $ in code, and splits a paragraph at display maths', () => {
    const d = parseSummary(page('<section><h2>M</h2><p>a $x&lt;y$ b $$z^2$$ c <code>$5</code> \\$ d</p></section>'), 's');
    const html = d.sections[0].html;
    expect(html).toMatch(/^<p>a <span class="math" data-va="[^"]+"><svg [^>]*>[\s\S]*<\/svg><\/span> b <\/p><div class="math-display"><svg/);
    expect(html).toMatch(/<\/div><p> c <code>\$5<\/code> \$ d<\/p>$/);
    expect(html).not.toMatch(/style=/);
  });

  it('keeps an unparsable formula as escaped TeX and counts it', () => {
    const stats: MathStats = { formulas: 0, failed: 0 };
    const d = parseSummary(page('<section><h2>M $q$ &amp; <b>b</b></h2><p>bad $\\frac{1}{&lt;$ ok $\\llbracket m \\rrbracket$</p></section>'), 's', { stats });
    expect(d.sections[0].id).toBe('m-q-b');
    expect(d.sections[0].heading).toMatch(/^M <span class="math"[^>]*><svg [\s\S]*<\/svg><\/span> &amp; <strong>b<\/strong>$/);
    expect(d.sections[0].html).toMatch(/^<p>bad \$\\frac\{1\}\{&lt;\$ ok <span class="math"/);
    expect(stats).toEqual({ formulas: 3, failed: 1 });
  });
});

describe('buildData writes summary documents', () => {
  const out = mkdtempSync(join((mkdirSync(TMP, { recursive: true }), TMP), 'sums-'));
  afterAll(() => rmSync(out, { recursive: true, force: true }));

  it('fills index.sums and writes data/summaries/<slug>.json, clearing stale files', () => {
    mkdirSync(join(out, 'data', 'summaries'), { recursive: true });
    writeFileSync(join(out, 'data', 'summaries', 'stale.json'), '{}');
    const { index } = buildData(ROOT, out);
    expect(index.sums.length).toBeGreaterThanOrEqual(43);
    expect(existsSync(join(out, 'data', 'summaries', 'stale.json'))).toBe(false);
    const doc: SummaryDoc = JSON.parse(readFileSync(join(out, 'data', 'summaries', `${PHAT}.json`), 'utf8'));
    expect(doc.counts.tables).toBe(4);
    for (const s of index.sums) expect(existsSync(join(out, 'data', 'summaries', `${s.slug}.json`)), s.slug).toBe(true);
  }, 300_000);
});
