import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import { nextRunDate, RunSummary } from '../components/RunSummary';
import { fmtDay } from '../lib/dates';
import { PAGE_CONFIG, pageItems } from '../lib/listEngine';
import { useToday } from '../lib/today';
import { PAGE_ACCENT } from '../lib/tokens';
import { useListState } from '../lib/urlState';
import { dayYear, nextConferenceRows, type PageProps } from './common';

const LEDE =
  'New papers in photonics, post-quantum cryptography, homomorphic encryption, cryptography and hardware security, collected every Friday and checked against the source, plus conferences in the same fields.';

export function Home({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.home;
  const state = useListState('home');
  const latest = data.runs[data.runs.length - 1]?.date ?? today;
  const kicker = 'RUN ' + data.runs.length + ' / ' + dayYear(latest).toUpperCase() + ' / NEXT RUN ' + fmtDay(nextRunDate(latest, today)).toUpperCase();
  return (
    <>
      <PageHeader
        kicker={kicker}
        h1a="Research"
        h1b=" tracker"
        lede={LEDE}
        sideLabel="NEXT CONFERENCES"
        side={nextConferenceRows(data.confs, today, PAGE_ACCENT.conf)}
        accent={accent}
      />
      <RunSummary runs={data.runs} today={today} accent={accent} onPick={(f) => state[1]({ pills: { ...state[0].pills, pill: f } })} />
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
    </>
  );
}
