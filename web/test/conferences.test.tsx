import { act, cleanup, fireEvent, screen, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { confEntry } from '../src/lib/entries';
import { toIcs } from '../src/lib/ics';
import { monthGrid } from '../src/components/conf/MonthGrid';
import { isUpcoming, nextConferenceRows } from '../src/pages/common';
import { countLine, index, installSiteHooks, open, rows, rowTitles, TODAY } from './siteHarness';

installSiteHooks();

const conf = (prefix: string) => index.confs.find((c) => c.name.startsWith(prefix))!;

describe('next conferences side rows', () => {
  it('an event in progress shows 0 and NOW, with "until <end date>" in the sub line', () => {
    const vlsid = conf('VLSID 2027');
    const rows = nextConferenceRows(index.confs, '2027-01-03', '#E8C11C');
    expect(rows[0]).toMatchObject({ big: 0, unit: 'NOW', main: 'VLSID 2027', sub: vlsid.location + ' / until 6 Jan 2027' });
    expect(rows[1]).toMatchObject({ big: 22, unit: 'DAYS', main: 'ASP-DAC 2027' });
  });

  it('the first day counts as in progress, the day before is 1 DAYS; a past event is left out', () => {
    expect(nextConferenceRows(index.confs, '2027-01-02', '#E8C11C')[0]).toMatchObject({ big: 0, unit: 'NOW', main: 'VLSID 2027' });
    expect(nextConferenceRows(index.confs, '2027-01-01', '#E8C11C')[0]).toMatchObject({ big: 1, unit: 'DAYS', main: 'VLSID 2027' });
    expect(nextConferenceRows(index.confs, '2026-12-21', '#E8C11C').map((r) => r.main)).toEqual(['VLSID 2027', 'ASP-DAC 2027', 'SPIE Photonics West 2027']);
  });
});

describe('event names lead to the event in the list', () => {
  const next = () => document.querySelector<HTMLElement>('a.rt-side-main')!;
  const listed = (title: string) => rowTitles().some((t) => t!.startsWith(title));

  it('a deadline name opens the page, group and row, whatever is filtered; back returns', async () => {
    await open('/conferences/?dens=compact&view=months&pill.cont=Africa&shut=2027-04');
    const title = next().textContent!;
    expect(listed(title)).toBe(false);
    fireEvent.click(next());
    expect(listed(title)).toBe(true);
    expect(document.activeElement!.textContent).toContain(title);
    const p = new URLSearchParams(location.search);
    expect([p.has('show'), p.has('pill.cont'), p.get('dens'), p.get('view')]).toEqual([false, false, 'compact', 'months']);
  });

  it('works twice in a row and without groups', async () => {
    await open('/conferences/?group=none&sort=datedesc');
    const title = next().textContent!;
    for (let i = 0; i < 2; i++) {
      fireEvent.click(next());
      expect(document.activeElement!.textContent).toContain(title);
      (document.activeElement as HTMLElement).blur();
    }
  });

  it('a past event is found too, and the names on Home and in the Months view are links', async () => {
    const past = index.confs.find((c) => !isUpcoming(c, TODAY))!;
    await open('/conferences/?show=' + encodeURIComponent('c:' + past.name));
    expect(document.activeElement!.textContent).toBe(past.name);
    cleanup();
    await open('/');
    fireEvent.click(next());
    expect(location.pathname).toBe('/research-digest/conferences/');
    expect(document.activeElement!.textContent).toContain('VLSID 2027');
    cleanup();
    await open('/conferences/?view=months');
    fireEvent.click(screen.getByText('PKC 2027', { selector: '[data-month-event] span' }));
    expect(document.activeElement!.textContent).toContain('PKC 2027');
  });
});

describe('isUpcoming', () => {
  const base = conf('PKC 2027');
  it('is true from before the first day through the last day; to be announced counts by its start month', () => {
    expect(isUpcoming({ ...base, start: '2026-12-20', end: '2026-12-21' }, TODAY)).toBe(true);
    expect(isUpcoming({ ...base, start: '2026-12-19', end: '2026-12-20' }, TODAY)).toBe(false);
    expect(isUpcoming({ ...base, start: '2027-01-01', end: '2027-01-02' }, TODAY)).toBe(true);
    const tba = conf('ACISP 2027');
    expect(tba.tba).toBe(true);
    expect(isUpcoming(tba, TODAY)).toBe(true);
    expect(isUpcoming({ ...tba, start: '2026-11-01' }, TODAY)).toBe(false);
  });

  it('one rule for the Analytics figure, the Conferences header and the next conferences (TBA counted, not in countdown rows)', async () => {
    const n = index.confs.filter((c) => isUpcoming(c, TODAY)).length;
    await open('/analytics/');
    expect(screen.getByText('upcoming conferences').previousElementSibling!.textContent).toBe(String(n));
    cleanup();
    await open('/conferences/');
    expect(screen.getByText(new RegExp('^BROWSE / ' + n + ' UPCOMING /'))).toBeTruthy();
    const next = nextConferenceRows(index.confs, '2027-06-30', '#E8C11C').map((r) => r.main);
    expect(next).not.toContain('ACISP 2027');
    expect(index.confs.some((c) => c.tba && isUpcoming(c, '2027-06-30'))).toBe(true);
  });
});

/* ---------- Task 11: the Conferences page ---------- */

const bars = () => [...document.querySelectorAll('[data-bar]')] as HTMLElement[];
const barIds = () => [...new Set(bars().map((b) => b.getAttribute('data-bar')))];
const viewButton = (name: string) => within(screen.getByRole('group', { name: 'Calendar view' })).getByRole('button', { name });
const rowOf = (title: string) => rows().find((r) => r.querySelector('.rt-title')!.textContent === title)!;

describe('toIcs', () => {
  const ics = toIcs(conf('PKC 2027'), '2026-12-21');
  const unfolded = ics.replace(/\r\n /g, '');
  const lines = unfolded.split('\r\n');

  it('writes PKC 2027 as an all-day event with an exclusive end', () => {
    expect(lines).toContain('DTSTART;VALUE=DATE:20270301');
    expect(lines).toContain('DTEND;VALUE=DATE:20270305');
    expect(lines).toContain('SUMMARY:PKC 2027: 29th Conference on Public Key Cryptography');
    expect(lines).toContain('URL:' + conf('PKC 2027').url);
    expect(lines).toContain('DTSTAMP:20261221T000000Z');
    expect(lines.find((l) => l.startsWith('UID:'))).toBe('UID:pkc-2027-29th-conference-on-public-key-cryptography-20270301@maddnik.github.io');
    expect(lines[0]).toBe('BEGIN:VCALENDAR');
    expect(lines.at(-2)).toBe('END:VCALENDAR');
  });

  it('uses CRLF, folds at 75 octets and escapes text per RFC 5545', () => {
    expect(ics.endsWith('\r\n')).toBe(true);
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
    const enc = new TextEncoder();
    for (const l of ics.split('\r\n')) expect(enc.encode(l).length).toBeLessThanOrEqual(75);
    const c = { ...conf('PKC 2027'), location: 'Taipei, Taiwan', about: 'One; two, three\\four\nfive ' + 'é'.repeat(80) };
    const out = toIcs(c, '2026-12-21');
    for (const l of out.split('\r\n')) expect(enc.encode(l).length).toBeLessThanOrEqual(75);
    const un = out.replace(/\r\n /g, '').split('\r\n');
    expect(un).toContain('LOCATION:Taipei\\, Taiwan');
    expect(un).toContain('DESCRIPTION:One\\; two\\, three\\\\four\\nfive ' + 'é'.repeat(80));
  });

  it('refuses an event whose dates are to be announced', () => {
    expect(() => toIcs(conf('ACISP 2027'), '2026-12-21')).toThrow();
  });
});

describe('monthGrid', () => {
  const entries = index.confs.filter((c) => !c.tba).map((c) => confEntry(c, TODAY));

  it('January 2027: Monday weeks from 28 Dec, 3 events, VLSID split over two weeks, lanes stacked', () => {
    const g = monthGrid(entries, '2027-01', TODAY);
    expect(g.label).toBe('January 2027');
    expect(g.count).toBe(3);
    expect(g.weeks.map((w) => w.days[0].iso)).toEqual(['2026-12-28', '2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25']);
    const all = g.weeks.flatMap((w) => w.bars);
    expect([...new Set(all.map((b) => b.entry.title.split(':')[0]))]).toEqual(['VLSID 2027', 'ASP-DAC 2027', 'SPIE Photonics West 2027']);
    expect(g.weeks[0].bars[0]).toMatchObject({ col: 5, span: 2, lane: 0, contL: false, contR: true });
    expect(g.weeks[1].bars[0]).toMatchObject({ col: 0, span: 3, lane: 0, contL: true, contR: false });
    expect(g.weeks[4].bars.map((b) => [b.col, b.span, b.lane, b.contR])).toEqual([
      [0, 4, 0, false],
      [5, 2, 0, true],
    ]);
  });

  it('overlapping events take separate lanes (March 2027, week of 8 Mar)', () => {
    const g = monthGrid(entries, '2027-03', TODAY);
    const wk = g.weeks.find((w) => w.days[0].iso === '2027-03-08')!;
    const lanes = wk.bars.map((b) => b.lane);
    expect(Math.max(...lanes)).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < wk.bars.length; i++)
      for (let j = i + 1; j < wk.bars.length; j++) {
        const a = wk.bars[i], b = wk.bars[j];
        if (a.lane === b.lane) expect(a.col + a.span <= b.col || b.col + b.span <= a.col).toBe(true);
      }
    expect(wk.days.find((d) => d.iso === TODAY)).toBeUndefined();
    expect(monthGrid(entries, '2026-12', TODAY).weeks.flatMap((w) => w.days).find((d) => d.iso === TODAY)!.today).toBe(true);
  });
});

describe('Conferences page', () => {
  it('header: upcoming, countries and continents', async () => {
    await open('/conferences/');
    const upcoming = index.confs.filter((c) => (c.end || c.start) >= TODAY).length;
    expect(upcoming).toBe(62);
    const countries = new Set(index.confs.map((c) => c.country)).size;
    const continents = new Set(index.confs.map((c) => c.continent)).size;
    expect(screen.getByText(`BROWSE / 62 UPCOMING / ${countries} COUNTRIES / ${continents} CONTINENTS`)).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Conferences');
  });

  it('defaults to Calendar on the first month with an upcoming event; January 2027 shows 3 bars', async () => {
    await open('/conferences/');
    expect(viewButton('Calendar').getAttribute('aria-pressed')).toBe('true');
    expect(new URLSearchParams(window.location.search).has('view')).toBe(false);
    const cal = screen.getByRole('region', { name: 'Calendar' });
    expect(within(cal).getByText('January 2027')).toBeTruthy();
    expect(within(cal).getByText('3 EVENTS')).toBeTruthy();
    expect(barIds()).toHaveLength(3);
    expect(bars()).toHaveLength(4);
    expect(countLine()).toBe('62 OF 69 EVENTS');
    fireEvent.click(within(cal).getByRole('button', { name: 'Next month' }));
    expect(within(cal).getByText('February 2027')).toBeTruthy();
    fireEvent.click(within(cal).getByRole('button', { name: 'Today' }));
    expect(within(cal).getByText('December 2026')).toBeTruthy();
    // Past events are hidden under Upcoming: IEDM (12 to 16 Dec) is not drawn; VLSID's 2 and 3 Jan close the last week.
    expect(barIds()).toEqual(['c:' + conf('VLSID 2027').name]);
  });

  it('All shows the 7 past events; the calendar still opens on January 2027 and IEDM is drawn in December 2026', async () => {
    await open('/conferences/');
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(countLine()).toBe('69 OF 69 EVENTS');
    const cal = screen.getByRole('region', { name: 'Calendar' });
    expect(within(cal).getByText('January 2027')).toBeTruthy();
    fireEvent.click(within(cal).getByRole('button', { name: 'Previous month' }));
    expect(within(cal).getByText('December 2026')).toBeTruthy();
    expect(barIds()).toEqual(['c:' + conf('IEDM 2026').name, 'c:' + conf('VLSID 2027').name]);
  });

  it('clicking a bar opens the event panel with its website and Add to calendar, which downloads <short name>.ics', async () => {
    await open('/conferences/');
    const created: Blob[] = [];
    const clicks: string[] = [];
    const U = URL as unknown as { createObjectURL: (b: Blob) => string; revokeObjectURL: (u: string) => void };
    U.createObjectURL = (b) => (created.push(b), 'blob:x');
    U.revokeObjectURL = () => {};
    const spy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicks.push(this.download);
    });
    fireEvent.click(bars().find((b) => b.textContent === 'ASP-DAC 2027')!);
    const strip = screen.getByRole('dialog', { name: 'Event' });
    expect(new URLSearchParams(window.location.search).get('event')).toBe('c:' + conf('ASP-DAC 2027').name);
    expect(within(strip).getByRole('link', { name: 'Conference website' }).getAttribute('href')).toBe(conf('ASP-DAC 2027').url);
    expect(within(strip).getByText('ASP-DAC 2027: Asia and South Pacific Design Automation Conference')).toBeTruthy();
    fireEvent.click(within(strip).getByRole('button', { name: 'Add to calendar' }));
    expect(clicks).toEqual(['ASP-DAC 2027.ics']);
    expect(await created[0].text()).toContain('DTSTART;VALUE=DATE:20270125');
    expect(created[0].type).toBe('text/calendar;charset=utf-8');
    fireEvent.click(within(strip).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(new URLSearchParams(window.location.search).has('event')).toBe(false);
    spy.mockRestore();
  });

  it('panel and speakers: collapsible on the row only when present; the event panel shows them', async () => {
    await open('/conferences/');
    const pw = conf('SPIE Photonics West 2027');
    const row = rowOf(pw.name);
    expect(within(row).queryByText(pw.panel!)).toBeNull();
    fireEvent.click(within(row).getByRole('button', { name: 'Panel and speakers' }));
    expect(within(row).getByText(pw.panel!)).toBeTruthy();
    expect(within(row).getByRole('button', { name: 'Hide panel and speakers' }).getAttribute('aria-expanded')).toBe('true');
    expect(within(rowOf(conf('ASP-DAC 2027').name)).queryByRole('button', { name: 'Panel and speakers' })).toBeNull();
    fireEvent.click(bars().find((b) => b.textContent === 'SPIE Photonics West 2027')!);
    const strip = screen.getByRole('dialog', { name: 'Event' });
    expect(within(strip).getByText(pw.panel!)).toBeTruthy();
  });

  it('an ?event= link opens that event; an unknown one opens nothing', async () => {
    const pkc = conf('PKC 2027');
    await open('/conferences/?event=' + encodeURIComponent('c:' + pkc.name));
    expect(within(screen.getByRole('dialog', { name: 'Event' })).getByText(pkc.name)).toBeTruthy();
    cleanup();
    await open('/conferences/?event=c%3Anope');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('By continent: a cell click narrows the list to that continent and month, and the view stays in the URL', async () => {
    await open('/conferences/');
    fireEvent.click(viewButton('By continent'));
    expect(new URLSearchParams(window.location.search).get('view')).toBe('matrix');
    expect(viewButton('By continent').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Europe, January 2027: 0 events' }).hasAttribute('disabled')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Asia, January 2027: 2 events' }));
    const p = new URLSearchParams(window.location.search);
    expect([p.get('pill.cont'), p.get('from'), p.get('to'), p.get('view')]).toEqual(['Asia', '2027-01-01', '2027-01-31', 'matrix']);
    expect(countLine()).toBe('2 OF 69 EVENTS');
    expect(rowTitles().map((t) => t!.split(':')[0])).toEqual(['VLSID 2027', 'ASP-DAC 2027']);
  });

  it('the view loads from the URL and survives a pill change; back restores the previous view', async () => {
    await open('/conferences/?view=months');
    expect(viewButton('Months').getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /^Cryptography/ }));
    expect(new URLSearchParams(window.location.search).get('view')).toBe('months');
    expect(viewButton('Months').getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(viewButton('Calendar'));
    expect(new URLSearchParams(window.location.search).has('view')).toBe(false);
    await act(async () => {
      window.history.back();
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(viewButton('Months').getAttribute('aria-pressed')).toBe('true');
  });

  it('Months: a card per month with up to 6 events, a month click lists only that month', async () => {
    await open('/conferences/?view=months');
    const months = screen.getByRole('region', { name: 'Months' });
    const march = within(months).getByRole('button', { name: /^March 2027/ });
    expect(march.textContent).toContain('11 EVENTS');
    const card = march.parentElement!;
    expect(card.querySelectorAll('[data-month-event]')).toHaveLength(6);
    expect(within(card).getByText('+5 more in the list')).toBeTruthy();
    fireEvent.click(march);
    expect(countLine()).toBe('11 OF 69 EVENTS');
    const p = new URLSearchParams(window.location.search);
    expect([p.get('from'), p.get('to')]).toEqual(['2027-03-01', '2027-03-31']);
  });

  it('ACISP 2027 (dates to be announced): listed with its month, no bar, no Add to calendar', async () => {
    await open('/conferences/?from=2027-07-01&to=2027-07-31');
    const acisp = conf('ACISP 2027');
    const row = rowOf(acisp.name);
    expect(row.textContent).toContain('exact dates to be announced');
    expect(row.textContent).toContain('Jul 2027');
    expect(within(row).queryByRole('button', { name: 'Add to calendar' })).toBeNull();
    expect(within(rowOf(conf('OECC/IP 2027').name)).getByRole('button', { name: 'Add to calendar' })).toBeTruthy();
    const cal = screen.getByRole('region', { name: 'Calendar' });
    expect(within(cal).getByText('July 2027')).toBeTruthy();
    expect(barIds().length).toBeGreaterThan(3);
    expect(barIds()).not.toContain('c:' + acisp.name);
    fireEvent.click(viewButton('Months'));
    const card = within(screen.getByRole('region', { name: 'Months' })).getByRole('button', { name: /^July 2027/ }).parentElement!;
    const line = [...card.querySelectorAll('[data-month-event]')].find((l) => l.textContent!.includes('ACISP 2027'))!;
    expect(line.textContent).toMatch(/^TBA/);
  });
});
