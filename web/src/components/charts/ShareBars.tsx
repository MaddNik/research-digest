/**
 * "Field share by month": one stacked bar per month, a segment per field (the mockup's `share`).
 * Each segment carries its count as a title and as visually hidden text.
 */
import '../../styles/charts.css';

export interface ShareSeg {
  key: string;
  n: number;
  color: string;
  /** "Photonics, October: 12 of 189 (6%)". */
  title: string;
}

export interface ShareRow {
  /** Month key, YYYY-MM. */
  key: string;
  /** "Oct 26". */
  label: string;
  total: number;
  segs: ShareSeg[];
}

interface ShareBarsProps {
  rows: ShareRow[];
  /** Swatches under the bars. */
  legend: { label: string; color: string }[];
  label: string;
}

export function ShareBars({ rows, legend, label }: ShareBarsProps) {
  return (
    <>
      <div role="group" aria-label={label} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '18px' }}>
        {rows.map((m) => (
          <div key={m.key} data-month={m.key} style={{ display: 'grid', gridTemplateColumns: '64px minmax(0, 1fr) 40px', columnGap: '12px', alignItems: 'center' }}>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#A9AEB6' }}>{m.label}</span>
            <span style={{ display: 'flex', gap: '2px', height: '14px' }}>
              {m.segs.map((g) => (
                <span key={g.key} title={g.title} style={{ flex: `${g.n} 1 0`, height: '14px', borderRadius: '3px', background: g.color }}>
                  <span class="rt-vh">{g.title}</span>
                </span>
              ))}
            </span>
            <span data-total style={{ textAlign: 'right', fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#ECEDEF' }}>
              {m.total}
            </span>
          </div>
        ))}
      </div>
      <div aria-hidden="true" style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '6px 16px', fontSize: '12px', color: '#A9AEB6' }}>
        {legend.map((k) => (
          <span key={k.label} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ flex: '0 0 10px', width: '10px', height: '10px', borderRadius: '3px', background: k.color }} />
            {k.label}
          </span>
        ))}
      </div>
    </>
  );
}
