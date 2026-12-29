/**
 * The story of a deep summary: `summaries/<slug>/story.json`, written by automation/stories.py. `checkStory` holds every
 * rule a story must pass, `resolveStory` turns a passed one into what the page draws, `sourceText` is what its writer reads.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Bars, Story, StoryPicture, SummaryDoc } from '../../src/lib/types';
import { plainText } from './layout';
import { numbersIn, shownValue } from './numbers';
import { parseSummary, summaryHtml } from './summaries';
import { renderTex } from './tex';

/* ---------- the file ---------- */

interface BarsSource { type: 'bars'; title?: string; caption?: string; section: number; series: string[]; rows: { label: string; note?: string; shown: string[] }[] }
interface ShareSource { type: 'share'; caption: string; section: number; rows: { label: string; shown: string }[] }
interface ScaleSource { type: 'scale'; caption: string; section: number; series: string[]; rows: { label: string; shown: string }[] }
interface FormulaSource { type: 'formula'; caption: string; section: number; tex: string }
interface FigureSource { type: 'figure'; caption: string; file: string }
interface DrawingSource { type: 'drawing'; caption: string; file: string }
export type PictureSource = BarsSource | ShareSource | ScaleSource | FormulaSource | FigureSource | DrawingSource;

export interface StorySource {
  result: string;
  figures: { value: string; label: string; quote: string }[];
  chart: BarsSource | null;
  care: { text: string; quote: string }[];
  chapters: { label: string; heading: string; text: string; sections: number[]; picture: PictureSource | null }[];
}

/* ---------- the summary, as the writer and the checker read it ---------- */

export interface StoryInput {
  title: string;
  sections: { heading: string; text: string; formulas: string[]; figures: string[] }[];
  /** SVG files in assets/, which only a drawing may name. */
  drawings: (file: string) => boolean;
  images: (file: string) => boolean;
}

const cells = (row: string) => [...row.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => plainText(c[1]).trim());
/** Sanitised section HTML with formulas as TeX, as plain text with one block a line. */
const readable = (html: string) =>
  plainText(
    html
      .replace(/<figure>[\s\S]*?<\/figure>/g, (f) => `<p>[figure ${/assets\/([^"]+)"/.exec(f)?.[1] ?? 'without a file'}] ${/<figcaption>([\s\S]*?)<\/figcaption>/.exec(f)?.[1] ?? ''}</p>`)
      .replace(/<tr>([\s\S]*?)<\/tr>/g, (_, r: string) => `| ${cells(r).join(' | ')} |\n`)
      .replace(/<li>/g, '- ')
      .replace(/<h[34][^>]*>/g, '\n### ')
      .replace(/<\/(p|li|h[34]|table|pre|div)>/g, '</$1>\n'),
  )
    .replace(/\r/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

export function storyInput(root: string, slug: string): StoryInput {
  const doc = parseSummary(summaryHtml(root, slug), slug, { root, raw: true, tex: true });
  return {
    title: doc.title,
    sections: doc.sections.map((s) => ({
      heading: plainText(s.heading).trim(),
      text: readable(s.html),
      formulas: [...s.html.matchAll(/<div class="math-display">([\s\S]*?)<\/div>/g)].map((m) => plainText(m[1]).trim()),
      figures: [...s.html.matchAll(/<img src="[^"]*\/assets\/([^"/]+)"/g)].map((m) => m[1]),
    })),
    images: (file) => /^[\w-]+\.(png|jpe?g)$/.test(file) && existsSync(join(root, 'summaries', slug, 'assets', file)),
    drawings: (file) => /^[\w-]+\.svg$/.test(file) && existsSync(join(root, 'summaries', slug, 'assets', file)),
  };
}

export const sourceText = (input: StoryInput): string =>
  [`# ${input.title}`, ...input.sections.map((s, i) => `## Section ${i + 1}: ${s.heading}\n\n${s.text}`)].join('\n\n') + '\n';

/* ---------- the rules ---------- */

const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const same = (tex: string) => tex.replace(/^\$\$|\$\$$|^\\\[|\\\]$/g, '').replace(/\\tag\{[^}]*\}/g, '').replace(/\s+/g, '');
/** Letters and digits only, without TeX commands: a quote may differ from the text in signs and spaces, not in words. */
const letters = (s: string) => s.replace(/\\[a-zA-Z]+/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

/** Every fault of `story`, one sentence each; empty when it may be shown. */
export function checkStory(story: unknown, input: StoryInput): string[] {
  const faults: string[] = [];
  const add = (where: string, what: string) => void faults.push(`${where}: ${what}`);
  const all = numbersIn(input.sections.map((s) => `${s.heading}\n${s.text}`).join('\n') + '\n' + input.title);
  const quoted = input.sections.map((s) => letters(s.text));
  const count = input.sections.length;

  const known = (where: string, text: string, numbers = all, place = 'the summary') => {
    const missing = [...numbersIn(text)].filter((n) => !numbers.has(n));
    if (missing.length) add(where, `${missing.join(', ')} is not in ${place}; use its exact numbers`);
  };
  /** A text the page shows; false when it is missing. */
  const text = (where: string, v: unknown, max: number, numbers = true): v is string => {
    if (typeof v !== 'string' || !v.trim()) return add(where, 'is missing'), false;
    if (v.length > max) add(where, `is ${v.length} characters long, at most ${max}`);
    if (/[\u2013\u2014]/.test(v)) add(where, 'has a long dash; write "to" for a range, or a comma');
    if (/[$\\^]|<\/?[a-z]/i.test(v)) add(where, 'has LaTeX or HTML; write plain text, 2¹⁶ or 2⁸⁶·⁴ for a power');
    if (numbers) known(where, v);
    return true;
  };
  const quote = (where: string, v: unknown): v is string => {
    if (typeof v !== 'string' || letters(v).length < 8) return add(where, 'needs a quote of at least a few words'), false;
    if (!quoted.some((t) => t.includes(letters(v)))) add(where, `the quote "${v.slice(0, 60)}" is not in the summary word for word`);
    return true;
  };
  /** Numbers of the section a chart names, or null after a fault. */
  const sectionNumbers = (where: string, n: unknown) => {
    if (!Number.isInteger(n) || (n as number) < 1 || (n as number) > count) return add(where, `section ${String(n)} does not exist`), null;
    return numbersIn(input.sections[(n as number) - 1].text);
  };
  /** Values of shown labels: one unit, numbers from the named section. */
  const values = (where: string, p: { section: number }, shown: unknown[]) => {
    const numbers = sectionNumbers(where, p.section);
    const read = shown.map((s) => (typeof s === 'string' ? shownValue(s) : null));
    const bad = read.findIndex((r) => !r || r.value <= 0);
    if (bad >= 0) return add(where, `"${String(shown[bad])}" is not one number with its unit`), [];
    for (const s of shown) {
      text(where, s, 24, false);
      if (numbers) known(where, s as string, numbers, `section ${p.section}`);
    }
    const units = [...new Set(read.map((r) => r!.unit))];
    if (units.length > 1) add(where, `mixes the units ${units.map((u) => `"${u}"`).join(' and ')}`);
    return read.map((r) => r!.value);
  };
  const rowsOf = (where: string, p: { rows: unknown }, min: number, max: number) => {
    const rows = list(p.rows) as { label: string; note?: string; shown: unknown }[];
    if (rows.length < min || rows.length > max) add(where, `needs ${min} to ${max} rows`);
    rows.forEach((r) => text(`${where} row label`, r?.label, 40));
    return rows;
  };
  const series = (where: string, v: unknown, min: number, max: number) => {
    const names = list(v);
    if (names.length < min || names.length > max) add(where, `needs ${min} to ${max} series names`);
    names.forEach((s) => text(`${where} series`, s, 40));
    return names.length;
  };
  const bars = (where: string, p: BarsSource) => {
    const n = series(where, p.series, 1, 3);
    const rows = rowsOf(where, p, 2, 8);
    for (const r of rows) {
      if (r?.note != null) text(`${where} row note`, r.note, 40);
      if (list(r?.shown).length !== n) add(where, `row "${r?.label}" needs one value for each series`);
    }
    const v = values(where, p, rows.flatMap((r) => list(r?.shown)));
    if (v.length && Math.max(...v) > 200 * Math.min(...v)) add(where, 'the largest value is over 200 times the smallest, so the short bars vanish; choose closer rows');
    // One series has no legend, so bare numbers get their meaning from the title or caption alone.
    const said = `${p.title ?? ''} ${p.caption ?? ''}`.toLowerCase();
    const words = String(list(p.series)[0] ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
    if (n === 1 && rows.every((r) => /^[\d.,\s]+$/.test(String(list(r?.shown)[0]))) && !/\b(in|per) /.test(said) && !words.some((w) => said.includes(w))) add(where, `the name of a single series is not drawn; say "${p.series[0]}", with the unit if it has one, in the ${p.type === 'bars' && p.caption != null ? 'caption' : 'title'}`);
    // Compared are the bars of a row, or with one series the rows.
    const groups = n > 1 ? rows.map((_, i) => v.slice(i * n, (i + 1) * n)) : [v];
    if (v.length && groups.every((g) => Math.max(...g) < 1.15 * Math.min(...g))) add(where, 'the bars start at zero and differ by less than 15%, so they look the same; say it in the text instead');
  };
  const picture = (where: string, p: PictureSource | null | undefined) => {
    if (p == null) return;
    text(`${where} caption`, p.caption, 200);
    if (p.type === 'bars') return bars(where, p);
    if (p.type === 'share') {
      const v = values(where, p, rowsOf(where, p, 1, 4).map((r) => r?.shown));
      if (v.some((x) => x > 100) || list(p.rows).some((r) => !/%$/.test(String((r as { shown: string })?.shown)))) add(where, 'a share is a percentage up to 100%');
      return;
    }
    if (p.type === 'scale') {
      series(where, p.series, 2, 2);
      const v = values(where, p, rowsOf(where, p, 1, 2).map((r) => r?.shown));
      if (v.some((x) => x <= 1 || x > 30)) add(where, 'a scale shows factors above 1 and up to 30');
      const saving = list(p.rows).find((r) => /\b(less|lower|shorter|smaller|fewer|cheaper)\b/i.test(String((r as { label: string })?.label))) as { label: string } | undefined;
      if (saving) add(where, `"${saving.label}": the first name gets the larger square, so put the one that needs more first and name the quantity`);
      return;
    }
    if (p.type === 'formula') {
      if (!sectionNumbers(where, p.section)) return;
      if (typeof p.tex !== 'string' || !input.sections[p.section - 1].formulas.some((f) => same(f) === same(p.tex))) add(where, `the formula is not a display formula of section ${p.section}`);
      else if (!renderTex(bareTex(p.tex), true).ok) add(where, 'the formula cannot be drawn');
      return;
    }
    if (p.type === 'figure') {
      if (!input.sections.some((s) => s.figures.includes(p.file)) && !input.images(String(p.file))) add(where, `${String(p.file)} is not a figure of the summary`);
      return;
    }
    if (p.type === 'drawing') {
      if (!input.drawings(String(p.file))) add(where, `${String(p.file)} does not exist`);
      return;
    }
    add(where, `"${String((p as { type: unknown }).type)}" is not a kind of picture`);
  };

  if (!story || typeof story !== 'object') return ['the file is not a JSON object'];
  const s = story as StorySource;
  text('result', s.result, 220);
  if (list(s.figures).length > 4) add('figures', 'at most 4');
  for (const f of list(s.figures) as StorySource['figures']) {
    const where = `figure "${f?.value}"`;
    if (!text(where, f?.value, 18) || !text(`${where} label`, f?.label, 90)) continue;
    if (!numbersIn(f.value).size) add(where, 'has no number');
    if (quote(where, f.quote)) known(where, f.value, numbersIn(f.quote), 'its quote');
  }
  if (s.chart != null) {
    text('chart title', s.chart.title, 60);
    if (s.chart.type !== 'bars') add('chart', 'must be of type bars');
    else bars('chart', s.chart);
  }
  if (list(s.care).length > 3) add('care', 'at most 3');
  for (const c of list(s.care) as StorySource['care']) if (text('care', c?.text, 220)) quote(`care "${c.text.slice(0, 30)}"`, c.quote);

  const chapters = list(s.chapters) as StorySource['chapters'];
  if (chapters.length < 3 || chapters.length > 7) add('chapters', `${chapters.length} chapters, 3 to 7 are needed`);
  chapters.forEach((c, i) => {
    const where = `chapter ${i + 1}`;
    text(`${where} label`, c?.label, 24);
    text(`${where} heading`, c?.heading, 60);
    if (text(`${where} text`, c?.text, 700)) {
      const n = c.text.trim().split(/\s+/).length;
      if (n < 25 || n > 80) add(`${where} text`, `has ${n} words, 25 to 80 are needed`);
    }
    picture(`${where} picture`, c?.picture);
    if (!list(c?.sections).length) add(where, 'has no section of the full text');
  });
  const used = chapters.flatMap((c) => list(c?.sections));
  for (let n = 1; n <= count; n++) {
    const times = used.filter((u) => u === n).length;
    if (times !== 1) add('sections', `section ${n} is under ${times} chapters, it must be under one`);
  }
  const unknown = used.filter((u) => !Number.isInteger(u) || (u as number) < 1 || (u as number) > count);
  if (unknown.length) add('sections', `${unknown.join(', ')} does not exist`);
  return faults;
}

/** TeX without delimiters and equation number, to draw it alone. */
const bareTex = (tex: string) => tex.trim().replace(/^\$\$|\$\$$|^\\\[|\\\]$/g, '').replace(/\\tag\{[^}]*\}/g, '');

/* ---------- for the page ---------- */

function resolveBars(p: BarsSource): Bars {
  const rows = p.rows.map((r) => ({ label: r.label, note: r.note ?? '', values: r.shown.map((shown) => ({ shown, value: shownValue(shown)!.value })) }));
  const max = Math.max(...rows.flatMap((r) => r.values.map((v) => v.value)));
  return { series: p.series, rows: rows.map((r) => ({ label: r.label, note: r.note, bars: r.values.map((v) => ({ shown: v.shown, size: v.value / max })) })) };
}

function resolvePicture(p: PictureSource, dir: string, url: string): StoryPicture {
  const { caption = '' } = p;
  if (p.type === 'bars') return { type: 'bars', caption, ...resolveBars(p) };
  if (p.type === 'share') return { type: 'share', caption, rows: p.rows.map((r) => ({ ...r, size: shownValue(r.shown)!.value / 100 })) };
  if (p.type === 'scale') return { type: 'scale', caption, series: p.series, rows: p.rows.map((r) => ({ ...r, side: Math.sqrt(shownValue(r.shown)!.value) })) };
  if (p.type === 'figure') return { type: 'figure', caption, src: `${url}assets/${p.file}` };
  if (p.type === 'drawing') return { type: 'drawing', caption, svg: readFileSync(join(dir, 'assets', p.file), 'utf8').trim() };
  const r = renderTex(bareTex(p.tex), true);
  if (!r.ok) throw new Error(`the formula "${p.tex}" cannot be drawn: ${r.error}`);
  // A wide formula shrinks to its column, down to two thirds; wider still, it scrolls.
  const width = parseFloat(/^<svg[^>]* width="([\d.]+)ex"/.exec(r.svg)?.[1] ?? '0');
  return { type: 'formula', caption, html: r.svg.replace('<svg', `<svg style="min-width: ${((width * 2) / 3).toFixed(1)}ex"`) };
}

/** The story of `doc` for the page; null when the summary has none. Throws with every fault when a rule is broken. */
export function readStory(root: string, doc: SummaryDoc, url: string): Story | null {
  const dir = join(root, 'summaries', doc.slug);
  const file = join(dir, 'story.json');
  if (!existsSync(file)) return null;
  const s = JSON.parse(readFileSync(file, 'utf8')) as StorySource;
  const faults = checkStory(s, storyInput(root, doc.slug));
  if (faults.length) throw new Error(`summaries: ${doc.slug}: story.json:\n  ${faults.join('\n  ')}`);
  return {
    result: s.result,
    figures: s.figures.map(({ value, label }) => ({ value, label })),
    chart: s.chart && { title: s.chart.title!, ...resolveBars(s.chart) },
    care: s.care.map((c) => c.text),
    chapters: s.chapters.map((c) => ({ label: c.label, heading: c.heading, text: c.text, sections: c.sections.map((n) => n - 1), picture: c.picture && resolvePicture(c.picture, dir, url) })),
  };
}
