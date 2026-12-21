/** Conference calendar, By continent view: continent by month counts (mockup calCols and calRows). */
import { MON, monthLabel } from '../../lib/dates';
import type { Entry } from '../../lib/entries';
import { CONTINENT_ORDER, one } from '../../lib/listEngine';
import { monthKeys } from './MonthGrid';

const MONO = "'DM Mono', monospace";
const TH = { padding: '12px 4px', fontFamily: MONO, fontWeight: 400, fontSize: '11px', color: '#8A909A', borderBottom: '1px solid #1E2024' } as const;
const TD = { borderBottom: '1px solid #17181B' } as const;

interface ConfMatrixProps {
  /** Filtered events, soonest first. */
  events: Entry[];
  onPick: (month: string, continent: string) => void;
}

export function ConfMatrix({ events, onPick }: ConfMatrixProps) {
  const mk = monthKeys(events);
  const cont = (e: Entry) => one(e.keys.continent);
  const seen = [...new Set(events.map(cont))];
  const conts = [...CONTINENT_ORDER.filter((c) => seen.includes(c)), ...seen.filter((c) => !CONTINENT_ORDER.includes(c))];
  const cnt = (c: string, k: string) => events.filter((e) => cont(e) === c && e.iso.slice(0, 7) === k).length;
  const cmax = Math.max(1, ...conts.flatMap((c) => mk.map((k) => cnt(c, k))));
  return (
    <div role="region" aria-label="By continent" style={{ marginTop: '14px', overflowX: 'auto', border: '1px solid #1E2024', borderRadius: '12px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
        <thead>
          <tr>
            <th style={{ ...TH, textAlign: 'left', padding: '12px 14px', letterSpacing: '0.1em' }}>CONTINENT</th>
            {mk.map((k) => (
              <th key={k} style={TH}>
                {MON[+k.slice(5, 7) - 1] + (k.slice(5, 7) === '01' ? ' ' + k.slice(2, 4) : '')}
              </th>
            ))}
            <th style={{ ...TH, padding: '12px 14px', textAlign: 'right' }}>ALL</th>
          </tr>
        </thead>
        <tbody>
          {conts.map((c) => (
            <tr key={c}>
              <td style={{ ...TD, padding: '8px 14px', color: '#C4C8CE', whiteSpace: 'nowrap' }}>{c}</td>
              {mk.map((k) => {
                const n = cnt(c, k);
                const label = c + ', ' + monthLabel(k) + ': ' + n + (n === 1 ? ' event' : ' events');
                return (
                  <td key={k} style={{ ...TD, padding: '6px 4px', textAlign: 'center' }}>
                    <button
                      type="button"
                      title={label}
                      aria-label={label}
                      disabled={!n}
                      onClick={() => onPick(k, c)}
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '8px',
                        border: 0,
                        padding: 0,
                        fontFamily: MONO,
                        fontSize: '12px',
                        cursor: n ? 'pointer' : 'default',
                        background: n ? 'rgba(232,193,28,' + (0.18 + (0.62 * n) / cmax).toFixed(2) + ')' : '#121316',
                        color: n ? (n / cmax > 0.5 ? '#0E0F11' : '#ECEDEF') : '#2A2D33',
                      }}
                    >
                      {n || ''}
                    </button>
                  </td>
                );
              })}
              <td style={{ ...TD, padding: '8px 14px', textAlign: 'right', fontFamily: MONO, color: '#ECEDEF' }}>{events.filter((e) => cont(e) === c).length}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
