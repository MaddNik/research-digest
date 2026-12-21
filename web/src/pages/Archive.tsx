import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import type { SideRow } from '../components/SidePanel';
import { PAGE_CONFIG, pageItems } from '../lib/listEngine';
import { useToday } from '../lib/today';
import { FIELDS, FIELD_SHORT, PAGE_ACCENT } from '../lib/tokens';
import type { Run } from '../lib/types';
import { dayYear, firstRun, tagNames, type PageProps } from './common';

/** "BUSIEST RUNS": the three runs with the most papers (earlier run first on a tie) and their largest field. */
export function busiestRuns(runs: Run[], color: string): SideRow[] {
  return runs
    .map((r) => ({ d: r.date, n: FIELDS.reduce((a, f) => a + r.counts[f], 0), top: [...FIELDS].sort((x, y) => r.counts[y] - r.counts[x])[0] }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
    .map((r) => ({ big: r.n, unit: 'PAPERS', color, main: 'Run of ' + dayYear(r.d), sub: 'most in ' + FIELD_SHORT[r.top] }));
}

export function Archive({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.archive;
  const first = firstRun(data);
  return (
    <>
      <PageHeader
        kicker={'BROWSE / ' + data.posts.length + ' PAPERS / ' + data.runs.length + ' RUNS'}
        h1a="Archive"
        h1b=""
        lede={'Every paper since the first run on ' + (first ? dayYear(first) : '') + '. Search, filter by field, month, run or keyword, and group the list the way you need.'}
        sideLabel="BUSIEST RUNS"
        side={busiestRuns(data.runs, accent)}
        accent={accent}
      />
      <ListSection page="archive" items={pageItems('archive', data, today)} config={PAGE_CONFIG.archive} title="All papers" unit="papers" today={today} runs={data.runs} accent={accent} labels={tagNames(data.tags)} />
    </>
  );
}
