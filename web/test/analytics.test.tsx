import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Heatmap, heatTicks, tickGap } from '../src/components/charts/Heatmap';
import { fmtDay } from '../src/lib/dates';
import { risingTags } from '../src/lib/tags';
import { countLine, CUTOFF, index, installSiteHooks, open } from './siteHarness';

installSiteHooks();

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
  it('shuffle reaches every paper of the run: N presses for N papers show N distinct titles', async () => {
    await open('/analytics/');
    const box = screen.getByText('RANDOM PAPER FROM THIS RUN').closest('[data-random]') as HTMLElement;
    const week = index.posts.filter((p) => p.date === CUTOFF);
    const seen = new Set<string>();
    for (let i = 0; i < week.length; i++) {
      fireEvent.click(within(box).getByRole('button', { name: 'Another random paper' }));
      seen.add(box.querySelector('[data-pick]')!.textContent!);
    }
    expect(seen.size).toBe(week.length);
    expect([...seen].every((t) => week.some((p) => p.title === t))).toBe(true);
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

describe('Heatmap axis', () => {
  /** `n` run dates, `step` days apart from `from` (36 runs 11 days apart span more than a year). */
  const runDates = (n: number, from: string, step: number) =>
    Array.from({ length: n }, (_, i) => new Date(Date.parse(from + 'T00:00:00Z') + i * step * 864e5).toISOString().slice(0, 10));
  const mount = (dates: string[]) => {
    const rows = [{ key: 'PQC', label: 'PQC', color: '#A779E9', total: dates.length, values: dates.map(() => 1) }];
    render(<Heatmap rows={rows} dates={dates} label="Runs" onPick={() => {}} cellHref={() => '#'} />);
    const axis = document.querySelector('[data-heat-ticks]') as HTMLElement;
    const ticks = [...axis.querySelectorAll('[data-tick]')] as HTMLElement[];
    return { axis, ticks, cells: document.querySelector('.rt-heat-cells') as HTMLElement };
  };

  it('30 runs: ticks sit in the cell grid at their run column; a 7th run too close to the last is dropped', () => {
    const dates = runDates(30, '2026-05-01', 7);
    const { axis, ticks, cells } = mount(dates);
    expect(axis.style.gridTemplateColumns).toBe(cells.style.gridTemplateColumns);
    expect(axis.style.gap).toBe(cells.style.gap);
    expect(ticks.map((t) => Number(t.getAttribute('data-tick')))).toEqual([0, 7, 14, 21, 29]);
    for (const t of ticks) expect(t.style.gridColumn).toBe(String(Number(t.getAttribute('data-tick')) + 1));
    expect(ticks.map((t) => t.textContent)).toEqual([0, 7, 14, 21, 29].map((i) => fmtDay(dates[i])));
    cleanup();
  });

  it('36 runs over more than a year: one tick per run date even when two share a day and month', () => {
    const dates = runDates(36, '2026-01-01', 11);
    const { axis, ticks, cells } = mount(dates);
    expect(axis.style.gridTemplateColumns).toBe(cells.style.gridTemplateColumns);
    expect(ticks.map((t) => Number(t.getAttribute('data-tick')))).toEqual([0, 7, 14, 21, 28, 35]);
    expect(new Set(ticks.map((t) => t.getAttribute('data-date'))).size).toBe(6);
    for (const t of ticks) expect(t.style.gridColumn).toBe(String(Number(t.getAttribute('data-tick')) + 1));
    cleanup();
  });

  it('collided labels across years keep their own tick (same label, different run)', () => {
    // Runs on 1 Jan 2026 and 1 Jan 2027 at ticks 0 and 7: equal labels, distinct dates.
    const dates = [...runDates(7, '2026-01-01', 7), ...runDates(8, '2027-01-01', 7)];
    const { ticks } = mount(dates);
    expect(ticks[0].textContent).toBe(ticks[1].textContent);
    expect(ticks.map((t) => t.getAttribute('data-date'))).toEqual(['2026-01-01', '2027-01-01', dates[14]]);
    cleanup();
  });
});

describe('Heatmap tick gap from the cell pitch', () => {
  const dates33 = Array.from({ length: 33 }, (_, i) => new Date(Date.parse('2026-05-01T00:00:00Z') + i * 7 * 864e5).toISOString().slice(0, 10));
  const idx = (pitch: number) => heatTicks(dates33, tickGap(pitch)).map((t) => t.i);

  it('keeps label centres at least a label width plus 8 px apart', () => {
    // 390 px: about 10.7 px per run, so 28 sits 4 runs (43 px) before the last and is dropped.
    expect(tickGap(10.7)).toBe(5);
    expect(idx(10.7)).toEqual([0, 7, 14, 21, 32]);
    // 1440 px: about 23 px per run, 4 runs (92 px) is room enough.
    expect(tickGap(23)).toBe(3);
    expect(idx(23)).toEqual([0, 7, 14, 21, 28, 32]);
  });

  it('thins the 7th-run ticks too when the cells are very narrow', () => {
    // 5 px per run: 10 runs per label; every 7th run would overlap.
    expect(tickGap(5)).toBe(10);
    const t = idx(5);
    for (let k = 1; k < t.length; k++) expect(t[k] - t[k - 1]).toBeGreaterThanOrEqual(10);
    expect(t.at(-1)).toBe(32);
  });
});
