import { fmtDay } from '../lib/dates';
import type { ListWindow, Preset } from '../lib/listEngine';
import type { Run } from '../lib/types';
import { FIELDS } from '../lib/tokens';
import { PILL_STYLE, ROW_LABEL } from './Pills';

interface DateBarProps {
  presets: Preset[];
  window: ListWindow;
  /** Bounds of the From and To inputs. */
  min: string;
  max: string;
  /** Runs, oldest first; empty hides the RUNS strip. */
  runs: Run[];
  accent: string;
  onPreset: (key: string) => void;
  /** A custom window (from the inputs or a run square). */
  onRange: (from: string, to: string) => void;
}

const DATE_INPUT = {
  height: '32px',
  padding: '0 8px',
  background: '#121316',
  border: '1px solid #2A2D33',
  borderRadius: '8px',
  color: '#ECEDEF',
  fontFamily: "'DM Mono', monospace",
  fontSize: '12px',
  colorScheme: 'dark',
} as const;

const runTotal = (r: Run) => FIELDS.reduce((a, f) => a + (r.counts[f] || 0), 0);
const dayYear = (iso: string) => fmtDay(iso) + ' ' + iso.slice(0, 4);

/** "Showing ..." line under the RUNS strip (mockup winLabel). */
export function windowLabel(w: ListWindow): string {
  if (!w.from && !w.to) return 'All dates';
  if (w.from === w.to) return 'Run of ' + dayYear(w.from);
  return (w.from ? dayYear(w.from) : 'start') + ' to ' + (w.to ? dayYear(w.to) : 'latest');
}

/** WHEN presets, From and To inputs, and the RUNS strip. */
export function DateBar({ presets, window: w, min, max, runs, accent, onPreset, onRange }: DateBarProps) {
  const rmax = Math.max(1, ...runs.map(runTotal));
  const inWin = (iso: string) => (!w.from || iso >= w.from) && (!w.to || iso <= w.to);
  return (
    <>
      <div style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
        <span style={ROW_LABEL}>WHEN</span>
        {presets.map((p) => {
          const on = p.key === w.pre;
          return (
            <button
              key={p.key}
              type="button"
              class="rt-o"
              aria-pressed={on}
              onClick={() => onPreset(p.key)}
              style={{ ...PILL_STYLE, border: `1px solid ${on ? accent : '#2A2D33'}`, color: on ? accent : '#A9AEB6' }}
            >
              {p.label}
            </button>
          );
        })}
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '6px', fontSize: '12px', color: '#8A909A' }}>
          From
          <input type="date" value={w.from} min={min} max={max} onChange={(e) => onRange((e.currentTarget as HTMLInputElement).value, w.to)} style={DATE_INPUT} />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#8A909A' }}>
          To
          <input type="date" value={w.to} min={min} max={max} onChange={(e) => onRange(w.from, (e.currentTarget as HTMLInputElement).value)} style={DATE_INPUT} />
        </label>
      </div>
      {runs.length > 0 && (
        <div style={{ marginTop: '10px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <span style={{ ...ROW_LABEL, paddingTop: '6px' }}>RUNS</span>
          <div style={{ flex: '1 1 auto', minWidth: 0 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
              {runs.map((r) => {
                const n = runTotal(r);
                const title = 'Run of ' + fmtDay(r.date) + ': ' + n + ' papers';
                const sel = inWin(r.date) && !!(w.from || w.to);
                return (
                  <button
                    key={r.date}
                    type="button"
                    title={title}
                    aria-label={title}
                    aria-pressed={sel}
                    onClick={() => onRange(r.date, r.date)}
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '5px',
                      padding: 0,
                      cursor: 'pointer',
                      background: `rgba(236,237,239,${(0.08 + (0.82 * n) / rmax).toFixed(2)})`,
                      border: `2px solid ${sel ? accent : 'transparent'}`,
                    }}
                  />
                );
              })}
            </div>
            <div style={{ marginTop: '6px', fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#8A909A' }}>
              {'Showing ' + windowLabel(w) + '. Click a square for one run, or pick dates.'}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
