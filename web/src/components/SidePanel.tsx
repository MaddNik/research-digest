import { onLinkClick } from '../routes';

export interface SideRow {
  big: string | number;
  unit: string;
  color: string;
  main: string;
  sub: string;
  /** Where the name leads, within the site. */
  href?: string;
}

interface SidePanelProps {
  label: string;
  rows: SideRow[];
}

/** Right column of the page header: a mono label over rows on a `76px minmax(0,1fr)` grid. */
export function SidePanel({ label, rows }: SidePanelProps) {
  return (
    <div class="rt-side">
      <div class="rt-side-label">{label}</div>
      {rows.map((s, i) => (
        <div key={i} class="rt-side-row" style={{ gridTemplateColumns: '76px minmax(0, 1fr)' }}>
          <div>
            <div class="rt-side-big" style={{ color: s.color }}>
              {s.big}
            </div>
            <div class="rt-side-unit">{s.unit}</div>
          </div>
          <div>
            {s.href ? (
              <a class="rt-side-main" href={s.href} onClick={onLinkClick}>
                {s.main}
              </a>
            ) : (
              <div class="rt-side-main">{s.main}</div>
            )}
            <div class="rt-side-sub">{s.sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
