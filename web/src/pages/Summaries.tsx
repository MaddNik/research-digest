import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import type { SideRow } from '../components/SidePanel';
import { PAGE_CONFIG, pageItems } from '../lib/listEngine';
import { useToday } from '../lib/today';
import { PAGE_ACCENT } from '../lib/tokens';
import type { PageProps } from './common';

/** "HOW TO REQUEST ONE", the mockup's three steps. */
const requestSteps = (color: string): SideRow[] => [
  { big: '01', unit: 'STEP', color, main: 'Press Generate deep summary', sub: 'on any paper' },
  { big: '02', unit: 'STEP', color, main: 'A request is filed on GitHub', sub: 'as a summary-request issue' },
  { big: '03', unit: 'STEP', color, main: 'Published on the next poll', sub: 'the button then reads View' },
];

/** Deep summaries list: every summary grouped by area; a row opens its reader. */
export function Summaries({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.sum;
  return (
    <>
      <PageHeader
        kicker={'BROWSE / ' + data.sums.length + ' SUMMARIES'}
        h1a="Deep"
        h1b=" summaries"
        lede="Long write-ups of single papers covering motivation, method, results and caveats, with the paper's own figures and tables. Requested from any paper."
        sideLabel="HOW TO REQUEST ONE"
        side={requestSteps(accent)}
        accent={accent}
      />
      <ListSection page="sum" items={pageItems('sum', data, today)} config={PAGE_CONFIG.sum} title="All deep summaries" unit="summaries" today={today} runs={data.runs} accent={accent} />
    </>
  );
}
