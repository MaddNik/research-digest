/** Pictures of a deep summary's briefing and chapters, drawn from the numbers, figures and formulas of the summary. */
import { useState } from 'preact/hooks';
import { onPaper } from '../lib/figureTone';
import type { Bars, StoryPicture } from '../lib/types';

/** Colours of the bars of a row: the paper first, then what it is compared with. */
const SERIES = ['var(--accent)', '#5F6570', '#8A909A'];

const Legend = ({ names }: { names: string[] }) => (
  <div class="pc-legend">
    {names.map((n, i) => (
      <span key={n}>
        <i style={{ background: SERIES[i] }} />
        {n}
      </span>
    ))}
  </div>
);

export function BarChart({ series, rows }: Bars) {
  // Every bar leaves room for the longest value, so the lengths stay comparable.
  const room = Math.max(...rows.flatMap((r) => r.bars.map((b) => b.shown.length)));
  return (
    <div>
      {series.length > 1 && <Legend names={series} />}
      <div class="pc-bars">
        {rows.map((r) => (
          <div class="pc-row" key={r.label}>
            <div class="pc-label">
              {r.label}
              {r.note && <small>{r.note}</small>}
            </div>
            <div>
              {r.bars.map((b, i) => (
                <div class="pc-bar" key={i}>
                  <i style={{ width: `calc((100% - ${room}ch - 10px) * ${b.size.toFixed(4)})`, background: SERIES[i] }} />
                  {b.shown}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A figure of the paper: ink on paper is inverted for the dark page, everything else stays. Unseen until that is known. */
export function PaperFigure({ src, alt }: { src: string; alt: string }) {
  const [tone, setTone] = useState('');
  return <img class={'pc-figure ' + tone} src={src} alt={alt} onLoad={(e) => setTone(onPaper(e.currentTarget) ? 'paper' : 'plain')} onError={() => setTone('plain')} />;
}

function Body({ p }: { p: StoryPicture }) {
  if (p.type === 'bars') return <BarChart series={p.series} rows={p.rows} />;
  if (p.type === 'share')
    return (
      <div>
        {p.rows.map((r) => (
          <div class="pc-share" key={r.label}>
            <div>
              {r.label}
              <b>{r.shown}</b>
            </div>
            <div class="pc-track">
              <i style={{ width: r.size * 100 + '%' }} />
            </div>
          </div>
        ))}
      </div>
    );
  if (p.type === 'scale')
    return (
      <div>
        <Legend names={p.series} />
        <div class="pc-scale" style={{ '--side': Math.max(...p.rows.map((r) => r.side)) }}>
          {p.rows.map((r) => (
            <div key={r.label}>
              <div class="pc-squares">
                <i style={{ background: SERIES[1] }} />
                <i style={{ background: SERIES[0], '--n': r.side }} />
              </div>
              <b>{r.shown}</b>
              {r.label}
            </div>
          ))}
        </div>
      </div>
    );
  if (p.type === 'figure') return <PaperFigure src={p.src} alt={p.caption} />;
  return <div class={'pc-' + p.type} dangerouslySetInnerHTML={{ __html: p.type === 'formula' ? p.html : p.svg }} />;
}

export const Picture = ({ picture }: { picture: StoryPicture }) => (
  <figure class="pc">
    <Body p={picture} />
    <figcaption>{picture.caption}</figcaption>
  </figure>
);
