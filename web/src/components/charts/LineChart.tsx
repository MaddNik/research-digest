/**
 * Manim-style line chart, ported from the mockup's `lineChart`: thin axes with arrow tips, recessive grid,
 * 2 px lines, point markers ringed in the panel colour, legend toggles and a crosshair tooltip.
 * Drawn at the measured width. The legend (or caption) sits in the flow above the plot, so it wraps
 * rather than covering the lines, and a visually hidden table carries every number for screen readers.
 */
import { useRef, useState } from 'preact/hooks';
import { COLOR } from '../../lib/tokens';
import { useWidth } from './useWidth';
import '../../styles/charts.css';

export interface LineSeries {
  label: string;
  color: string;
  values: number[];
  /** Hidden by its legend toggle. */
  off?: boolean;
}

const L = 52;
const R = 24;
const T = 28;
const B = 40;
const AXIS = '#C9CCD1';
const GRID = '#1A1B1E';
const TICK = '#8A8A8A';

/** Plot geometry of the mockup's `lineChart` (top margin reduced: the legend is above the svg, not inside it). */
export function lineGeometry(series: LineSeries[], labels: string[], W: number, H: number) {
  const iw = W - L - R;
  const ih = H - T - B;
  const n = labels.length;
  const vis = series.filter((s) => !s.off);
  const mx = Math.max(1, ...vis.flatMap((s) => s.values));
  const step = mx <= 5 ? 1 : mx <= 12 ? 2 : mx <= 25 ? 5 : 10;
  const ymax = Math.ceil(mx / step) * step;
  const x = (i: number) => L + (n < 2 ? 0 : (i * iw) / (n - 1));
  const y = (v: number) => T + ih - (v / ymax) * ih;
  const y0 = T + ih;
  const grid: { y: number; label: number }[] = [];
  for (let v = 0; v <= ymax; v += step) grid.push({ y: y(v), label: v });
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 72))));
  const xt = labels
    .map((label, i) => ({ x: x(i), label, i }))
    .filter((t) => t.i % every === 0 || t.i === n - 1)
    .filter((t) => t.i === n - 1 || x(n - 1) - x(t.i) >= 56);
  const axes = `M${L} ${T - 18}V${y0}H${W - R + 10}`;
  const tips = `M${L - 4} ${T - 12}L${L} ${T - 20}L${L + 4} ${T - 12}Z M${W - R + 4} ${y0 - 4}L${W - R + 12} ${y0}L${W - R + 4} ${y0 + 4}Z`;
  const lines = vis.map((s) => ({ s, d: s.values.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ') }));
  const cellW = n < 2 ? iw : iw / (n - 1);
  return { x, y, y0, ih, grid, xt, axes, tips, lines, vis, cellW };
}

interface LineChartProps {
  series: LineSeries[];
  /** One label per point (run dates as "11 Dec"). */
  labels: string[];
  /** Accessible name of the chart and caption of its data table. */
  label: string;
  /** Svg height for a measured width; default the mockup's 300 to 420 band (less the legend row). */
  height?: number | ((width: number) => number);
  /** Shows the legend as toggles; called with the series index. */
  onToggle?: (index: number) => void;
  /** Text above the plot when there is no legend. */
  caption?: string;
  /** Tooltip heading before the label. */
  tipPrefix?: string;
}

const defaultHeight = (w: number) => Math.round(Math.min(420, Math.max(300, w * 0.38))) - 36;

export function LineChart({ series, labels, label, height = defaultHeight, onToggle, caption, tipPrefix = 'RUN OF ' }: LineChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const W = useWidth(ref);
  const H = typeof height === 'number' ? height : height(W);
  const [hover, setHover] = useState<number | null>(null);
  const g = lineGeometry(series, labels, W, H);
  const n = labels.length;
  const cross = hover !== null && hover < n;
  const cx = cross ? g.x(hover) : 0;
  const tipPos = cx > W * 0.6 ? { left: Math.max(8, (cx / W) * 100 - 2) + '%', transform: 'translateX(-100%)' } : { left: `calc(${(cx / W) * 100}% + 14px)` };

  return (
    <div ref={ref} class="rt-chart-panel">
      <div class="rt-chart-top">
        {onToggle
          ? series.map((s, i) => (
              <button
                key={s.label}
                type="button"
                class="rt-legend-btn"
                aria-pressed={!s.off}
                onClick={() => onToggle(i)}
                style={{ display: 'flex', alignItems: 'center', gap: '7px', minHeight: '28px', padding: '0 4px', background: 'none', border: 0, borderRadius: '4px', cursor: 'pointer', fontFamily: 'Sora, sans-serif', fontSize: '12px', color: s.off ? '#6F7681' : '#C4C8CE' }}
              >
                <span aria-hidden="true" style={{ width: '14px', height: '2px', borderRadius: '2px', background: s.off ? COLOR.outline : s.color }} />
                {s.label}
              </button>
            ))
          : caption && <span aria-hidden="true">{caption}</span>}
      </div>
      <div style={{ position: 'relative' }}>
        <svg role="img" aria-label={label} width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', width: '100%', height: 'auto' }} onMouseLeave={() => setHover(null)}>
          {g.grid.map((t) => (
            <g key={t.label}>
              <line x1={L} x2={W - R} y1={t.y.toFixed(1)} y2={t.y.toFixed(1)} stroke={GRID} stroke-width="1" />
              <text x={L - 10} y={(t.y + 4).toFixed(1)} fill={TICK} font-family="DM Mono, monospace" font-size="11" text-anchor="end">
                {t.label}
              </text>
            </g>
          ))}
          {g.xt.map((t) => (
            <text key={t.i} x={t.x.toFixed(1)} y={H - 14} fill={TICK} font-family="DM Mono, monospace" font-size="11" text-anchor="middle">
              {t.label}
            </text>
          ))}
          <path d={g.axes} fill="none" stroke={AXIS} stroke-width="1.2" />
          <path d={g.tips} fill={AXIS} stroke="none" />
          {cross && <line x1={cx.toFixed(1)} x2={cx.toFixed(1)} y1={T} y2={g.y0} stroke="#4B515A" stroke-width="1" stroke-dasharray="3 3" />}
          {g.lines.map(({ s, d }) => (
            <path key={s.label} data-series={s.label} d={d} fill="none" stroke={s.color} stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
          ))}
          {g.vis.map((s) =>
            s.values.map((v, i) => (
              <circle key={s.label + i} cx={g.x(i).toFixed(1)} cy={g.y(v).toFixed(1)} r={hover === i ? 5 : 3.5} fill={s.color} stroke={COLOR.chartPanel} stroke-width="2" />
            )),
          )}
          {labels.map((_, i) => (
            <rect key={i} x={(g.x(i) - g.cellW / 2).toFixed(1)} y={T} width={g.cellW.toFixed(1)} height={g.ih} fill="transparent" onMouseEnter={() => setHover(i)} />
          ))}
        </svg>
        {cross && (
          <div aria-hidden="true" style={{ position: 'absolute', top: '20px', ...tipPos, minWidth: '170px', padding: '12px 14px', background: COLOR.face, border: '1px solid ' + COLOR.outline, borderRadius: '10px', pointerEvents: 'none' }}>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', letterSpacing: '0.1em', color: COLOR.textSecondary }}>{tipPrefix + labels[hover].toUpperCase()}</div>
            {g.vis
              .map((s) => ({ s, v: s.values[hover] }))
              .sort((a, b) => b.v - a.v)
              .map(({ s, v }) => (
                <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', fontSize: '12px', color: COLOR.textSecondary }}>
                  <span style={{ flex: '0 0 6px', width: '6px', height: '6px', borderRadius: '50%', background: s.color }} />
                  <span style={{ flex: 1 }}>{s.label}</span>
                  <span style={{ fontFamily: "'DM Mono', monospace", color: COLOR.text }}>{v}</span>
                </div>
              ))}
          </div>
        )}
      </div>
      <table class="rt-vh">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Run</th>
            {series.map((s) => (
              <th key={s.label} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={i}>
              <th scope="row">{l}</th>
              {series.map((s) => (
                <td key={s.label}>{s.values[i]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
