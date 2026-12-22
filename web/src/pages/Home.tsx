import { EntryRow } from '../components/EntryRow';
import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import { openPaper } from '../components/PaperPanel';
import { nextRunDate, RunSummary } from '../components/RunSummary';
import { Section } from '../components/Section';
import { SidePanel } from '../components/SidePanel';
import { useLists } from '../lib/bookmarks';
import { fmtDay } from '../lib/dates';
import { paperEntry } from '../lib/entries';
import { PAGE_CONFIG, pageItems } from '../lib/listEngine';
import { usePhone } from '../lib/phone';
import { readMarks, useNewSinceLastVisit } from '../lib/readMarks';
import { useToday } from '../lib/today';
import { PAGE_ACCENT } from '../lib/tokens';
import type { Post } from '../lib/types';
import { useListState } from '../lib/urlState';
import { dayYear, nextConferenceRows, type PageProps } from './common';

const LEDE =
  'New papers in photonics, post-quantum cryptography, homomorphic encryption, cryptography and hardware security, collected every Friday and checked against the source, plus conferences in the same fields.';

/** The run's picks, each with the reason to read it in place of its description. */
function StartHere({ picks, accent }: { picks: Post[]; accent: string }) {
  const [lists, toggle] = useLists();
  const { papers } = readMarks.use();
  if (!picks.length) return null;
  return (
    <Section id="start-here" title="Start here" note={picks.length + (picks.length === 1 ? ' pick' : ' picks') + ' from this run'} style={{ marginTop: '56px' }}>
      {picks.map((p) => (
        <EntryRow key={p.url} entry={{ ...paperEntry(p), desc: p.pick!, read: papers[p.url] }} compact={false} fullDesc accent={accent} lists={lists} onToggle={toggle} onOpenPaper={openPaper} />
      ))}
    </Section>
  );
}

export function Home({ data }: PageProps) {
  const today = useToday();
  const phone = usePhone();
  const accent = PAGE_ACCENT.home;
  const state = useListState('home');
  const latest = data.runs[data.runs.length - 1]?.date ?? today;
  const added = useNewSinceLastVisit(data.posts, latest);
  const kicker = 'RUN ' + data.runs.length + ' / ' + dayYear(latest).toUpperCase() + ' / NEXT RUN ' + fmtDay(nextRunDate(latest, today)).toUpperCase();
  const conferences = { label: 'NEXT CONFERENCES', rows: nextConferenceRows(data.confs, today, PAGE_ACCENT.conf) };
  return (
    <>
      {/* On phones the papers come first and the conferences last. */}
      <PageHeader
        kicker={kicker}
        h1a="Research"
        h1b=" tracker"
        lede={LEDE}
        sideLabel={phone ? '' : conferences.label}
        side={phone ? [] : conferences.rows}
        accent={accent}
      />
      <RunSummary runs={data.runs} today={today} added={added} accent={accent} onPick={(f) => state[1]({ pills: { ...state[0].pills, pill: f } })} />
      <StartHere picks={data.posts.filter((p) => p.date === latest && p.pick)} accent={accent} />
      <ListSection
        page="home"
        items={pageItems('home', data, today)}
        config={PAGE_CONFIG.home}
        title="Papers in this run"
        unit="papers"
        today={today}
        runs={data.runs}
        accent={accent}
        state={state}
      />
      {phone && (
        <div style={{ marginTop: '56px' }}>
          <SidePanel {...conferences} />
        </div>
      )}
    </>
  );
}
