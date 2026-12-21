/**
 * "Runs by field": one row per field, one cell per run, brighter for more papers (the mockup's `heat`).
 * Cells are links named with their count, so the numbers are reachable without hover; a plain click
 * calls `onPick`, a modified click follows `cellHref`.
 */
import { fmtDay } from '../../lib/dates';
import '../../styles/charts.css';

export interface HeatRow {
  key: string;
  label: string;
  color: string;
  total: number;
  /** Papers per run, one per date. */
  values: number[];
}

interface HeatmapProps {
  rows: HeatRow[];
  /** Run dates, YYYY-MM-DD, oldest first. */
  dates: string[];
  /** Accessible name of the cell group. */
  label: string;
  onPick: (key: string, runDate: string) => void;
  cellHref: (key: string, runDate: string) => string;
}

const EMPTY = '#121316';
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');

/** Runs between the last tick and a 7th-run tick before it, below which the 7th-run tick is dropped (labels would touch). */
const TICK_GAP = 4;

/** Axis ticks of the mockup: every 7th run and the last, by run index; a 7th run closer than TICK_GAP to the last is dropped. */
export function heatTicks(dates: string[]): { i: number; date: string }[] {
  const last = dates.length - 1;
  return dates.flatMap((date, i) => (i === last || (i % 7 === 0 && last - i >= TICK_GAP) ? [{ i, date }] : []));
}

export function Heatmap({ rows, dates, label, onPick, cellHref }: HeatmapProps) {
  const hmax = Math.max(1, ...rows.flatMap((r) => r.values));
  // Cells and tick labels share one grid, so a label sits over its run's column at any run count and width.
  const grid = { display: 'grid', gridTemplateColumns: `repeat(${dates.length}, minmax(0, 1fr))`, gap: '3px' };
  const last = dates.length - 1;
  return (
    <div role="group" aria-label={label} style={{ background: '#0A0A0B', border: '1px solid #1E2024', borderRadius: '14px', padding: '18px 20px 14px' }}>
      {rows.map((r) => (
        <div key={r.key} class="rt-heat-row" data-heat-row={r.key}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#C4C8CE' }}>
            <span style={{ flex: '0 0 6px', width: '6px', height: '6px', borderRadius: '50%', background: r.color }} />
            {r.label}
          </span>
          <span class="rt-heat-cells" style={grid}>
            {dates.map((d, i) => {
              const v = r.values[i] ?? 0;
              const title = r.label + ', run of ' + fmtDay(d) + ': ' + v + (v === 1 ? ' paper' : ' papers');
              return (
                <a
                  key={d}
                  class="rt-heat-cell"
                  href={cellHref(r.key, d)}
                  title={title}
                  aria-label={title}
                  onClick={(e) => {
                    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onPick(r.key, d);
                  }}
                  style={{ display: 'block', height: '20px', borderRadius: '4px', background: v ? `rgba(${rgb(r.color)},${(0.15 + (0.85 * v) / hmax).toFixed(2)})` : EMPTY }}
                />
              );
            })}
          </span>
          <span class="rt-heat-total" style={{ textAlign: 'right', fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#ECEDEF' }}>
            {r.total}
          </span>
        </div>
      ))}
      <div class="rt-heat-axis" aria-hidden="true">
        <span class="rt-heat-pad" />
        <span data-heat-ticks style={{ ...grid, fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#8A8A8A' }}>
          {heatTicks(dates).map(({ i, date }) => (
            // An anchor filling the run's column; the label is centred on it, the first and last held inside the axis.
            <span key={date} data-tick={i} data-date={date} style={{ gridColumn: String(i + 1), gridRow: '1', position: 'relative', height: '14px' }}>
              <span style={{ position: 'absolute', top: 0, whiteSpace: 'nowrap', ...(i === 0 ? { left: 0 } : i === last ? { right: 0 } : { left: '50%', transform: 'translateX(-50%)' }) }}>
                {fmtDay(date)}
              </span>
            </span>
          ))}
        </span>
        <span class="rt-heat-pad" />
      </div>
    </div>
  );
}
