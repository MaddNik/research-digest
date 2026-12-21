import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import { nextRunDate, RunSummary } from '../components/RunSummary';
import type { SideRow } from '../components/SidePanel';
import { daysBetween, fmtDay } from '../lib/dates';
import { PAGE_CONFIG, pageItems } from '../lib/listEngine';
import { useToday } from '../lib/today';
import { PAGE_ACCENT } from '../lib/tokens';
import type { Conference } from '../lib/types';
import { useListState } from '../lib/urlState';
import { dayYear, type PageProps } from './common';

const LEDE =
  'New papers in photonics, post-quantum cryptography, homomorphic encryption, cryptography and hardware security, collected every Friday and checked against the source, plus conferences in the same fields.';

/**
 * Header side panel "NEXT CONFERENCES": events not yet over, soonest first. Events whose dates are to be
 * announced are left out, since their day count would be a guess.
 */
export function nextConferenceRows(confs: Conference[], today: string, color: string): SideRow[] {
  return confs
    .filter((c) => !c.tba && daysBetween(today, c.end || c.start) >= 0)
    .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0))
    .slice(0, 3)
    .map((c) => ({ big: daysBetween(today, c.start), unit: 'DAYS', color, main: c.name.split(':')[0], sub: c.location + ' / ' + dayYear(c.start) }));
}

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
