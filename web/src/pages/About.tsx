import { PageHeader } from '../components/PageHeader';
import { ForceUpdateLink } from '../components/RunSummary';
import { PAGE_ACCENT } from '../lib/tokens';
import { dayYear, firstRun, type PageProps } from './common';

const PIPELINE = [
  { n: '01', t: 'Friday, 12:00', d: 'A scheduled run starts the weekly search across the five fields.' },
  { n: '02', t: 'Collect', d: 'New papers are gathered from arXiv and IACR ePrint.' },
  { n: '03', t: 'Verify', d: 'Title, authors, link and date come from the archive itself; summaries use only the abstract.' },
  { n: '04', t: 'Write', d: 'One post per paper: a short card summary and a longer write-up, tagged by field and keyword.' },
  { n: '05', t: 'Publish', d: 'The site rebuilds and the run appears on the home page.' },
];

const ROWS = [
  { k: 'Papers', v: 'Added weekly, with a short summary on the card and a longer write-up in a panel.' },
  { k: 'Deep summaries', v: 'Structured write-ups of single papers: motivation, methods, results and significance.' },
  { k: 'Conferences', v: 'Semiconductor, photonics and cryptography events, refreshed monthly.' },
  { k: 'Open source tools', v: 'Frameworks and libraries for the five fields, with module breakdowns.' },
  { k: 'My research', v: 'Bookmarks and a reading list, stored in this browser.' },
];

const H2 = { margin: 0, fontSize: '26px', fontWeight: 400, letterSpacing: '-0.02em' } as const;

export function About({ data }: PageProps) {
  const color = PAGE_ACCENT.about;
  const first = firstRun(data);
  return (
    <>
      <PageHeader
        kicker="ABOUT"
        h1a="About"
        h1b=""
        lede="A personal site for tracking research across five fields and the conferences where it is presented."
        sideLabel="SO FAR"
        side={[
          { big: data.posts.length, unit: 'PAPERS', color, main: 'Tracked', sub: first ? 'since ' + dayYear(first) : '' },
          { big: data.runs.length, unit: 'RUNS', color, main: 'Weekly', sub: 'Fridays at noon' },
          { big: data.sums.length, unit: 'SUMMARIES', color, main: 'Deep summaries', sub: 'on request' },
        ]}
        accent={color}
      />
      <section style={{ marginTop: '44px', maxWidth: '720px' }}>
        <h2 style={H2}>How it runs</h2>
        <ol style={{ margin: '20px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {PIPELINE.map((s) => (
            <li key={s.n} style={{ display: 'flex', gap: '20px' }}>
              <span style={{ flex: '0 0 28px', fontFamily: "'DM Mono', monospace", fontSize: '13px', color: '#8A909A' }}>{s.n}</span>
              <span>
                <span style={{ display: 'block', fontSize: '15px', fontWeight: 500 }}>{s.t}</span>
                <span style={{ display: 'block', marginTop: '4px', fontSize: '14px', lineHeight: 1.6, color: '#A9AEB6', fontWeight: 300 }}>{s.d}</span>
              </span>
            </li>
          ))}
        </ol>
        <p style={{ margin: '20px 0 0 48px', fontSize: '14px', lineHeight: 1.6, color: '#A9AEB6', fontWeight: 300 }}>
          To start a run outside the schedule: <ForceUpdateLink />
        </p>
        <h2 style={{ ...H2, margin: '48px 0 0' }}>Sections</h2>
        {ROWS.map((a) => (
          <div key={a.k} style={{ display: 'flex', gap: '20px', padding: '16px 0', borderBottom: '1px solid #1E2024' }}>
            <span style={{ flex: '0 0 150px', fontSize: '14px', color: '#ECEDEF' }}>{a.k}</span>
            <span style={{ fontSize: '14px', lineHeight: 1.6, color: '#A9AEB6', fontWeight: 300 }}>{a.v}</span>
          </div>
        ))}
        <p style={{ margin: '32px 0 0', paddingLeft: '14px', borderLeft: '2px solid #E0A24A', fontSize: '14px', lineHeight: 1.6, color: '#C4C8CE' }}>
          Paper summaries are generated automatically from abstracts and may contain errors or omissions. Always read the linked source before citing or building on a result.
        </p>
      </section>
    </>
  );
}
