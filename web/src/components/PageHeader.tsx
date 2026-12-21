import { SidePanel, type SideRow } from './SidePanel';

interface PageHeaderProps {
  kicker: string;
  h1a: string;
  h1b: string;
  lede: string;
  side: SideRow[];
  sideLabel: string;
  accent: string;
}

/** h1 size of the mockup: 48 px when the title is longer than 22 characters, else 66 px. */
export const h1Size = (title: string) => (title.length > 22 ? '48px' : '66px');

/** Page header of the mockup: kicker, two-tone h1 and lede on the left, side panel on the right. */
export function PageHeader({ kicker, h1a, h1b, lede, side, sideLabel, accent }: PageHeaderProps) {
  return (
    <header class="rt-header">
      <div class="rt-header-main">
        <div class="rt-kicker">{kicker}</div>
        <h1 class="rt-h1" style={{ fontSize: h1Size(h1a + h1b) }}>
          <span style={{ color: accent }}>{h1a}</span>
          {h1b}
        </h1>
        {lede && <p class="rt-lede">{lede}</p>}
      </div>
      {(side.length > 0 || sideLabel) && <SidePanel label={sideLabel} rows={side} />}
    </header>
  );
}
