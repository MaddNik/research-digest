// @vitest-environment node
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { layoutSection, plainText } from '../scripts/data/layout';
import { parseSummary, readSummaries, summaryHtml } from '../scripts/data/summaries';
import { renderTex } from '../scripts/data/tex';

const ROOT = resolve(__dirname, '../..');

describe('layoutSection: labels', () => {
  it('turns a bold label before a sentence into a sub-heading', () => {
    expect(layoutSection('<p><strong>Precision requirement.</strong> A single cell stores 6 bits.</p>', '')).toBe('<h3>Precision requirement</h3><p>A single cell stores 6 bits.</p>');
    expect(layoutSection('<p><strong>Dec</strong>: <em>Each</em> party adds.</p>', '')).toBe('<h3>Dec</h3><p><em>Each</em> party adds.</p>');
  });
  it('turns a label that stands alone into a sub-heading', () => {
    expect(layoutSection('<p><strong>Algorithm 6 - Barrett:</strong></p><pre><code>x</code></pre>', '')).toBe('<h3>Algorithm 6 - Barrett</h3><pre><code>x</code></pre>');
  });
  it('is one level below headings the section already has', () => {
    expect(layoutSection('<h3 id="a">A</h3><p><strong>Note.</strong> Text here.</p>', '')).toBe('<h3 id="a">A</h3><h4>Note</h4><p>Text here.</p>');
  });
  it('keeps bold text that is part of its sentence, a definition or in a list', () => {
    for (const html of [
      '<p><strong>Key switching (KS)</strong> converts a ciphertext.</p>',
      '<p><strong>KeyGen:</strong> each party samples a key.</p>',
      '<ul><li><strong>LWE.</strong> A vector.</li></ul>',
    ])
      expect(layoutSection(html, '')).toBe(html);
  });
});

describe('layoutSection: numbered lists', () => {
  it('splits (1); (2); and (3) and keeps the sentences after it as a paragraph', () => {
    expect(layoutSection('<p>It has three steps: (1) <em>switching</em>, cheap; (2) blind rotation; and (3) extraction, no work. The full algorithm is below.</p>', '')).toBe(
      '<p>It has three steps:</p><ol><li><em>switching</em>, cheap</li><li>Blind rotation</li><li>Extraction, no work</li></ol><p>The full algorithm is below.</p>',
    );
  });
  it('keeps full stops of items that are sentences', () => {
    expect(layoutSection('<p>Steps. (1) Pin it to core 1. (2) Read the counts. (3) Recover the key.</p>', '')).toBe('<p>Steps.</p><ol><li>Pin it to core 1.</li><li>Read the counts.</li><li>Recover the key.</li></ol>');
  });
  it('leaves two items, restarted numbers, references and open clauses alone', () => {
    for (const html of [
      '<p>Two problems: (1) noise; and (2) cost.</p>',
      '<p>Three hold: (1) a; (2) b; and (3) c, where M satisfies (1) and (2).</p>',
      '<p>By equations: (1) and (2) with (3) it follows.</p>',
      '<p>It claims to be, (1) the first; (2) fast; and (3) small.</p>',
    ])
      expect(layoutSection(html, '')).toBe(html);
  });
});

describe('layoutSection: tables', () => {
  it('marks number columns and the row of the paper itself', () => {
    const t = '<table><tr><th>Work</th><th>Type</th><th>PBS/s</th></tr><tr><td>NuFHE</td><td>GPU</td><td>2,500</td></tr><tr><td>Strix</td><td>ASIC</td><td>74,696</td></tr><tr><td>PHAT (this work)</td><td>Photonic</td><td>249,004</td></tr></table>';
    const out = layoutSection(t, 'PHAT');
    expect(out.match(/class="num"/g)).toHaveLength(4);
    expect(out).toContain('<tr class="own"><td>PHAT (this work)</td><td>Photonic</td><td class="num">249,004</td></tr>');
    expect(out).toContain('<th>Type</th><th class="num">PBS/s</th>');
  });
  it('marks no row when most rows start with the short name, and leaves merged cells alone', () => {
    const rows = ['TFHE-rs', 'TFHE-pp', 'Other'].map((x) => `<tr><td>${x}</td><td>1</td></tr>`).join('');
    expect(layoutSection(`<table><tr><th>A</th><th>B</th></tr>${rows}</table>`, 'TFHE')).not.toContain('own');
    const merged = '<table><tr><th colspan="2">A</th></tr><tr><td>1</td><td>2</td></tr></table>';
    expect(layoutSection(merged, '')).toBe(merged);
  });
});

describe('over every stored summary', () => {
  const words = (html: string) => plainText(html).toLowerCase().split(/\s+/).map((w) => w.replace(/^[.:;,]+|[.:;,]+$/g, '')).filter(Boolean);
  it('the layout drops no word but list numbers and the and/or before them', { timeout: 300_000 }, () => {
    let headings = 0, lists = 0;
    for (const { slug } of readSummaries(ROOT)) {
      const html = summaryHtml(ROOT, slug);
      const raw = parseSummary(html, slug, { root: ROOT, raw: true }), laid = parseSummary(html, slug, { root: ROOT });
      expect(laid.sections.map((s) => s.id), slug).toEqual(raw.sections.map((s) => s.id));
      raw.sections.forEach((s, i) => {
        const before = words(s.html), after = words(laid.sections[i].html);
        let a = 0;
        const dropped: string[] = [];
        for (const w of before) if (w === after[a]) a++; else dropped.push(w);
        expect(a, `${slug} / ${s.id}: stops at "${after[a]}"`).toBe(after.length);
        const marks = dropped.filter((w) => /^\(\d+\)$/.test(w)).length;
        expect(dropped.filter((w) => !/^(\(\d+\)|and|or)$/.test(w)), `${slug} / ${s.id}`).toEqual([]);
        expect(dropped.length - marks, slug).toBeLessThanOrEqual(marks);
        headings += (laid.sections[i].html.match(/<h[34]/g) ?? []).length - (s.html.match(/<h[34]/g) ?? []).length;
        lists += (laid.sections[i].html.match(/<ol>/g) ?? []).length - (s.html.match(/<ol>/g) ?? []).length;
      });
    }
    console.log(`layout: ${headings} labels became headings, ${lists} paragraphs became lists`);
    expect(headings).toBeGreaterThan(300);
    expect(lists).toBeGreaterThan(8);
  });
});

it('a numbered equation keeps the width it needs', () => {
  const r = renderTex('p = u_2 v_2 + u_0 v_0 \\tag{5}', true);
  expect(r.ok && parseFloat(r.minWidth!)).toBeGreaterThan(15);
  expect((renderTex('a+b', true) as { minWidth?: string }).minWidth).toBeUndefined();
});
