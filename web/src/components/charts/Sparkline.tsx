/** 96 x 26 keyword sparkline with an end dot (the mockup's `trend.spark`); decorative, the row states the numbers. */

interface SparklineProps {
  values: number[];
  color: string;
}

export function sparkPoints(values: number[]): [number, number][] {
  const mx = Math.max(1, ...values);
  const n = values.length;
  return values.map((v, i) => [4 + (n < 2 ? 0 : (i * 88) / (n - 1)), 22 - (v / mx) * 18]);
}

export function Sparkline({ values, color }: SparklineProps) {
  const pts = sparkPoints(values);
  if (!pts.length) return null;
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const [ex, ey] = pts[pts.length - 1];
  return (
    <svg aria-hidden="true" width="96" height="26" viewBox="0 0 96 26" style={{ flex: '0 0 auto' }}>
      <path d={d} fill="none" stroke={color} stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      <circle cx={ex.toFixed(1)} cy={ey.toFixed(1)} r="3" fill={color} />
    </svg>
  );
}
