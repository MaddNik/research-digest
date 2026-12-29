// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { numbersIn, shownValue } from '../scripts/data/numbers';
import { checkStory, readStory, sourceText, storyInput, type StorySource } from '../scripts/data/story';
import { parseSummary, readSummaries, summaryHtml } from '../scripts/data/summaries';

const ROOT = resolve(__dirname, '../..');
const PHAT = 'phat-photonic-accelerator-for-tfhe-2026-09-10';
const input = storyInput(ROOT, PHAT);
const phat = JSON.parse(readFileSync(join(ROOT, 'summaries', PHAT, 'story.json'), 'utf8')) as StorySource;
/** Faults of the PHAT story after one change. */
const after = (change: (s: StorySource) => void) => {
  const s = structuredClone(phat);
  change(s);
  return checkStory(s, input);
};
const nums = (t: string) => [...numbersIn(t)].sort((a, b) => a - b);

describe('numbersIn', () => {
  it('reads a power with decimals, and no number in a unit of area', () => {
    expect(nums('2⁸⁶·⁴ ciphertexts')).toEqual([2, 86.4]);
    expect(nums('36.96 mm² and 4 cm³')).toEqual([4, 36.96]);
  });
  it('reads one value however it is written', () => {
    for (const t of ['10,000', '10{,}000', '10\\,000', '10000']) expect(nums(t), t).toEqual([10000]);
    expect(nums('1.80× and 1.8')).toEqual([1.8]);
    expect(nums('2¹⁶ or $2^{16}$')).toEqual([2, 16]);
    expect(nums('sizes 512,1024')).toEqual([512, 1024]);
  });
  it('reads number words from two up, not one', () => expect(nums('one of Four phases, twice, two hundred, often')).toEqual([2, 4, 100]));
});

describe('shownValue', () => {
  it('reads the value and unit of a label', () => {
    expect(shownValue('249,004')).toEqual({ value: 249004, unit: '' });
    expect(shownValue('over 70×')).toEqual({ value: 70, unit: '×' });
    expect(shownValue('about 20% more')).toEqual({ value: 1.2, unit: '×' });
    expect(shownValue('9.59 s')).toEqual({ value: 9.59, unit: 's' });
    for (const bad of ['fast', '1 to 2', '63 / 36', '']) expect(shownValue(bad), bad).toBeNull();
  });
});

describe('checkStory', () => {
  it('passes the PHAT story', () => expect(checkStory(phat, input)).toEqual([]));

  it.each<[string, (s: StorySource) => void, RegExp]>([
    ['a result that is too long', (s) => void (s.result = 'word '.repeat(50)), /^result: is 250 characters long, at most 220$/],
    ['a long dash', (s) => void (s.chapters[0].heading = 'Slow \u2014 very slow'), /^chapter 1 heading: has a long dash/],
    ['LaTeX', (s) => void (s.chapters[0].heading = 'Cost $N$'), /^chapter 1 heading: has LaTeX or HTML/],
    ['a short text', (s) => void (s.chapters[1].text = 'Too short.'), /^chapter 2 text: has 2 words, 25 to 80 are needed$/],
    ['two chapters', (s) => void (s.chapters.length = 2), /^chapters: 2 chapters, 3 to 7 are needed$/],
    ['a section left out', (s) => void s.chapters[5].sections.pop(), /^sections: section 16 is under 0 chapters/],
    ['a section used twice', (s) => void s.chapters[5].sections.push(3), /^sections: section 3 is under 2 chapters/],
    ['a section that does not exist', (s) => void s.chapters[5].sections.push(99), /^sections: 99 does not exist$/],
    ['a rounded number', (s) => void (s.result = 'It is fast for 8.2 times the area.'), /^result: 8\.2 is not in the summary/],
    ['a wrong number as a word', (s) => void (s.chapters[0].heading = 'Nineteen times slower'), /^chapter 1 heading: 19 is not in the summary/],
    ['a chart number from another section', (s) => void (s.chart!.rows[0].shown[1] = '860.71'), /^chart: 860\.71 is not in section 13/],
    ['mixed units', (s) => void (s.chart!.rows[0].shown[1] = '147,615 ms'), /^chart: mixes the units "" and " ?ms"$/],
    ['bars that vanish', (s) => void (s.chart!.rows[0].shown[1] = '63'), /^chart: the largest value is over 200 times/],
    ['bars that look the same', (s) => void (s.chapters[4].picture = { type: 'bars', caption: 'x', section: 14, series: ['a'], rows: [{ label: 'a', shown: ['4.72×'] }, { label: 'b', shown: ['5.10×'] }] }), /^chapter 5 picture: the bars start at zero and differ by less than 15%/],
    ['one series whose name, which is not drawn, holds the unit', (s) => void (s.chapters[4].picture = { type: 'bars', caption: 'Memory needed.', section: 14, series: ['MB'], rows: [{ label: 'a', shown: ['4.72'] }, { label: 'b', shown: ['42'] }] }), /^chapter 5 picture: the name of a single series is not drawn/],
    ['a row without a value for each series', (s) => void s.chart!.rows[0].shown.pop(), /^chart: row "Set I" needs one value/],
    ['a quote that is not in the text', (s) => void (s.figures[2].quote = '8.1× more expensive to make'), /^figure "8\.1×": the quote/],
    ['a key number that its quote does not have', (s) => void (s.figures[2].quote = '10× higher power than Morphling'), /^figure "8\.1×": 8\.1 is not in its quote/],
    ['a care without a quote', (s) => void (s.care[0].quote = ''), /^care .*: needs a quote/],
    ['a figure that is not there', (s) => void (s.chapters[1].picture = { type: 'figure', caption: 'A cell.', file: 'figure_009.jpeg' }), /^chapter 2 picture: figure_009\.jpeg is not a figure/],
    ['a formula of its own', (s) => void (s.chapters[2].picture = { type: 'formula', caption: 'Energy.', section: 5, tex: 'E = mc^2' }), /^chapter 3 picture: the formula is not a display formula of section 5$/],
    ['a saving drawn as the larger square', (s) => void ((s.chapters[5].picture as { rows: { label: string }[] }).rows[0].label = 'less area'), /^chapter 6 picture: "less area": the first name gets the larger square/],
    ['a share above 100%', (s) => void (s.chapters[0].picture = { type: 'share', caption: 'x', section: 2, rows: [{ label: 'a', shown: '200%' }] }), /^chapter 1 picture: a share is a percentage/],
    ['an unknown picture', (s) => void (s.chapters[0].picture = { type: 'pie', caption: 'x' } as never), /^chapter 1 picture: "pie" is not a kind of picture$/],
  ])('names %s', (_, change, fault) => expect(after(change)).toEqual(expect.arrayContaining([expect.stringMatching(fault)])));

  it('accepts a formula of the summary, with or without its delimiters and number', () => {
    const tex = input.sections[4].formulas[1];
    for (const t of [tex, tex.replace(/\$\$/g, '').replace(/\\tag\{\d\}/, ' ')]) expect(after((s) => void (s.chapters[2].picture = { type: 'formula', caption: 'One butterfly.', section: 5, tex: t }))).toEqual([]);
  });

  it('accepts an image of the assets folder that the full text does not show', () => {
    const fpt = 'fpt-fixed-point-accelerator-torus-fhe-2026-06-24';
    expect(storyInput(ROOT, fpt).sections.flatMap((s) => s.figures)).not.toContain('figure_001.png');
    expect(storyInput(ROOT, fpt).images('figure_001.png')).toBe(true);
    expect(storyInput(ROOT, fpt).images('../index.html')).toBe(false);
  });

  it('does not throw on a file of the wrong shape', () => {
    for (const bad of [null, 3, [], {}, { chapters: 'x' }, { figures: [null], care: [null], chapters: [null, {}, { picture: { type: 'bars', rows: [null] } }], chart: {} }]) expect(checkStory(bad, input).length).toBeGreaterThan(0);
  });
});

describe('stories of the repository', () => {
  it('every story.json passes, and is resolved for the page', { timeout: 300_000 }, () => {
    const with_ = readSummaries(ROOT).filter((s) => existsSync(join(ROOT, 'summaries', s.slug, 'story.json')));
    expect(with_.map((s) => s.slug)).toContain(PHAT);
    for (const s of with_) expect(readStory(ROOT, parseSummary(summaryHtml(ROOT, s.slug), s.slug, { root: ROOT }), s.url)!.chapters.length, s.slug).toBeGreaterThanOrEqual(3);
  });
  it('resolves bar sizes, squares and picture addresses', () => {
    const url = `/research-digest/summaries/${PHAT}/`;
    const s = readStory(ROOT, parseSummary(summaryHtml(ROOT, PHAT), PHAT, { root: ROOT }), url)!;
    expect(s.chart!.rows[0].bars.map((b) => +b.size.toFixed(3))).toEqual([1, 0.593]);
    const [share, figure, drawing, bars, , scale] = s.chapters.map((c) => c.picture!);
    expect(share.type === 'share' && share.rows[0].size).toBe(0.99);
    expect(figure.type === 'figure' && figure.src).toBe(url + 'assets/figure_000.jpeg');
    expect(drawing.type === 'drawing' && drawing.svg).toMatch(/^<svg /);
    expect(bars.type === 'bars' && +bars.rows[0].bars[0].size.toFixed(4)).toBe(0.0171);
    expect(scale.type === 'scale' && +scale.rows[0].side.toFixed(3)).toBe(2.846);
    expect(s.chapters[0].sections).toEqual([0, 1, 3, 16]);
  });
  it('lets a formula shrink to two thirds of its width', () => {
    const slug = 'attention-is-all-you-need-2017-06-12';
    const p = readStory(ROOT, parseSummary(summaryHtml(ROOT, slug), slug, { root: ROOT }), '/')!.chapters.map((c) => c.picture).find((x) => x?.type === 'formula')!;
    const [, min, width] = /^<svg style="min-width: ([\d.]+)ex"[^>]* width="([\d.]+)ex"/.exec((p as { html: string }).html)!;
    expect(+min / +width).toBeCloseTo(2 / 3, 1);
  });
  it('gives the writer numbered sections with formulas, table rows and figure names', () => {
    const t = sourceText(input);
    expect(t).toContain('## Section 13: Results: PBS throughput comparison');
    expect(t).toContain('| Strix | ASIC | I / II / III | 74,696 / 39,600 / 21,104 |');
    expect(t).toContain('[figure figure_000.jpeg]');
    expect(t).toContain('$1.68\\times$');
  });
});
