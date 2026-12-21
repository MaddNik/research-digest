/**
 * Conference calendar, month grid: Monday weeks, one bar per event and week, bars stacked in lanes.
 * `monthGrid` is the mockup's monthGrid (scratchpad/template_main.html) as a pure function, without the run
 * hook; `MonthGrid` draws it, with the bars placed by calc(left / width) as the mockup does.
 */
import type { ComponentChildren } from 'preact';
import { MONTHS, isoMs, shiftDays } from '../../lib/dates';
import type { Entry } from '../../lib/entries';
import { Icon } from '../Icon';

export interface GridDay {
  iso: string;
  num: number;
  inMonth: boolean;
  today: boolean;
}

export interface GridBar {
  entry: Entry;
  /** First column (0 = Monday) and number of days in this week. */
  col: number;
  span: number;
  lane: number;
  /** The event continues from the previous week / into the next week. */
  contL: boolean;
  contR: boolean;
}

export interface GridWeek {
  days: GridDay[];
  bars: GridBar[];
  lanes: number;
}

export interface MonthGridData {
  label: string;
  /** Events overlapping the month. */
  count: number;
  weeks: GridWeek[];
}

const DAY_MS = 864e5;
const endOf = (e: Entry) => e.isoEnd || e.iso;

/** "2027-01" moved by `n` months. */
export const shiftMonth = (month: string, n: number) => new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);

/** Last day of a month key, YYYY-MM-DD. */
export const monthEnd = (month: string) => new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).toISOString().slice(0, 10);

/** Month keys from the first to the last start month of `events` (sorted by start), at most 25. */
export function monthKeys(events: Entry[]): string[] {
  const out: string[] = [];
  if (!events.length) return out;
  const lastKey = events[events.length - 1].iso.slice(0, 7);
  for (let k = events[0].iso.slice(0, 7); out.length < 25; k = shiftMonth(k, 1)) {
    out.push(k);
    if (k >= lastKey) break;
  }
  return out;
}

/**
 * The weeks of `month` (YYYY-MM) from the Monday on or before its first day to the Sunday on or after its
 * last, with the events of each week as bars: earlier start first, then the longer event, then by title;
 * each bar takes the first lane free before its first column. Pass events with fixed dates only.
 */
export function monthGrid(events: Entry[], month: string, today: string): MonthGridData {
  const first = month + '-01';
  const last = monthEnd(month);
  const dow0 = (new Date(isoMs(first)).getUTCDay() + 6) % 7;
  const weeks: GridWeek[] = [];
  for (let wStart = shiftDays(first, -dow0); wStart <= last; wStart = shiftDays(wStart, 7)) {
    const wEnd = shiftDays(wStart, 6);
    const days: GridDay[] = Array.from({ length: 7 }, (_, i) => {
      const iso = shiftDays(wStart, i);
      return { iso, num: +iso.slice(8, 10), inMonth: iso.slice(0, 7) === month, today: iso === today };
    });
    const wk = events
      .filter((e) => e.iso <= wEnd && endOf(e) >= wStart)
      .sort((x, y) => (x.iso !== y.iso ? (x.iso < y.iso ? -1 : 1) : endOf(x) !== endOf(y) ? (endOf(x) > endOf(y) ? -1 : 1) : x.sortTitle < y.sortTitle ? -1 : 1));
    const laneEnd: number[] = [];
    const bars = wk.map((entry) => {
      const s0 = entry.iso < wStart ? wStart : entry.iso;
      const e0 = endOf(entry) > wEnd ? wEnd : endOf(entry);
      const col = Math.round((isoMs(s0) - isoMs(wStart)) / DAY_MS);
      const c1 = Math.round((isoMs(e0) - isoMs(wStart)) / DAY_MS);
      let lane = laneEnd.findIndex((x) => x < col);
      if (lane < 0) lane = laneEnd.push(-1) - 1;
      laneEnd[lane] = c1;
      return { entry, col, span: c1 - col + 1, lane, contL: entry.iso < wStart, contR: endOf(entry) > wEnd };
    });
    weeks.push({ days, bars, lanes: laneEnd.length });
  }
  const count = events.filter((e) => e.iso.slice(0, 7) <= month && endOf(e).slice(0, 7) >= month).length;
  return { label: MONTHS[+month.slice(5, 7) - 1] + ' ' + month.slice(0, 4), count, weeks };
}

const DOW = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const NAV_BTN = {
  width: '32px',
  height: '32px',
  boxSizing: 'border-box',
  borderRadius: '8px',
  background: 'transparent',
  border: '1px solid #2A2D33',
  color: '#C4C8CE',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
} as const;
const MONO = "'DM Mono', monospace";

interface MonthGridProps {
  /** Events with fixed dates, as filtered by the list. */
  events: Entry[];
  month: string;
  today: string;
  accent: string;
  /** Id of the event whose details are open, else ''. */
  selected: string;
  onMonth: (month: string) => void;
  onSelect: (id: string) => void;
  /** The details strip of the selected event. */
  children?: ComponentChildren;
}

export function MonthGrid({ events, month, today, accent, selected, onMonth, onSelect, children }: MonthGridProps) {
  const g = monthGrid(events, month, today);
  return (
    <div role="region" aria-label="Calendar" style={{ marginTop: '14px', border: '1px solid #1E2024', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '12px 14px', borderBottom: '1px solid #1E2024' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
          <button type="button" class="rt-o" aria-label="Previous month" onClick={() => onMonth(shiftMonth(month, -1))} style={NAV_BTN}>
            <Icon name="chevron_left" size={18} />
          </button>
          <button type="button" class="rt-o" aria-label="Next month" onClick={() => onMonth(shiftMonth(month, 1))} style={NAV_BTN}>
            <Icon name="chevron_right" size={18} />
          </button>
          <span style={{ marginLeft: '8px', fontSize: '16px', fontWeight: 500, whiteSpace: 'nowrap' }}>{g.label}</span>
          <span style={{ marginLeft: '6px', fontFamily: MONO, fontSize: '11px', color: '#8A909A', whiteSpace: 'nowrap' }}>{g.count + (g.count === 1 ? ' EVENT' : ' EVENTS')}</span>
        </div>
        <button
          type="button"
          class="rt-o"
          onClick={() => onMonth(today.slice(0, 7))}
          style={{ height: '32px', padding: '0 12px', boxSizing: 'border-box', borderRadius: '999px', background: 'transparent', border: '1px solid #2A2D33', color: '#A9AEB6', fontFamily: 'Sora, sans-serif', fontSize: '12px', lineHeight: 1, cursor: 'pointer' }}
        >
          Today
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', borderBottom: '1px solid #1E2024' }}>
        {DOW.map((d) => (
          <div key={d} style={{ padding: '8px', fontFamily: MONO, fontSize: '10px', letterSpacing: '0.14em', color: '#8A909A', overflow: 'hidden' }}>
            {d}
          </div>
        ))}
      </div>
      {g.weeks.map((w) => (
        <div key={w.days[0].iso} style={{ position: 'relative', height: Math.max(96, 40 + w.lanes * 24) + 'px', borderBottom: '1px solid #17181B' }}>
          <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
            {w.days.map((d) => (
              <div key={d.iso} style={{ borderRight: '1px solid #17181B', padding: '6px 8px', background: d.inMonth ? 'transparent' : '#0B0C0D' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: '20px',
                    height: '20px',
                    borderRadius: '10px',
                    fontFamily: MONO,
                    fontSize: '11px',
                    color: d.today ? '#0E0F11' : d.inMonth ? '#C4C8CE' : '#4B515A',
                    background: d.today ? accent : 'transparent',
                  }}
                >
                  {d.num}
                </span>
              </div>
            ))}
          </div>
          {w.bars.map((b) => {
            const on = selected === b.entry.id;
            const l = b.contL ? 0 : 3;
            const r = b.contR ? 0 : 3;
            const lr = b.contL ? '0' : '6px';
            const rr = b.contR ? '0' : '6px';
            return (
              <button
                key={b.entry.id}
                type="button"
                data-bar={b.entry.id}
                aria-pressed={on}
                title={b.entry.title + ', ' + b.entry.meta}
                onClick={() => onSelect(on ? '' : b.entry.id)}
                style={{
                  position: 'absolute',
                  left: `calc(${b.col} * 100% / 7 + ${l}px)`,
                  width: `calc(${b.span} * 100% / 7 - ${l + r}px)`,
                  top: 32 + b.lane * 24 + 'px',
                  height: '20px',
                  boxSizing: 'border-box',
                  padding: '0 8px',
                  border: 0,
                  borderRadius: `${lr} ${rr} ${rr} ${lr}`,
                  background: b.entry.color,
                  color: '#0E0F11',
                  fontFamily: 'Sora, sans-serif',
                  fontSize: '11px',
                  fontWeight: 500,
                  lineHeight: '20px',
                  textAlign: 'left',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  cursor: 'pointer',
                  outline: on ? '2px solid #ECEDEF' : 'none',
                }}
              >
                {b.entry.title.split(':')[0]}
              </button>
            );
          })}
        </div>
      ))}
      {children}
    </div>
  );
}
