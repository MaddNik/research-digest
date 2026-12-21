import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import type { SideRow } from '../components/SidePanel';
import { tagTitle } from '../lib/entries';
import { PAGE_CONFIG, pageItems } from '../lib/listEngine';
import { useToday } from '../lib/today';
import { FIELD_COLOR, PAGE_ACCENT } from '../lib/tokens';
import type { TagStat } from '../lib/types';
import type { PageProps } from './common';

/**
 * "RISING KEYWORDS" (the mockup's trend): of the 40 keywords used most in the last 4 runs, those used at
 * least 3 times there, ordered by the rise over the 4 runs before, then by recent use.
 */
export function risingKeywords(tags: TagStat[]): SideRow[] {
  return [...tags]
    .sort((a, b) => b.recent - a.recent)
    .slice(0, 40)
    .filter((t) => t.recent >= 3)
    .sort((a, b) => b.recent - b.before - (a.recent - a.before) || b.recent - a.recent)
    .slice(0, 3)
    .map((t) => ({ big: t.recent, unit: 'PAPERS', color: FIELD_COLOR[t.field], main: tagTitle(t), sub: 'in the last 4 runs' }));
}

export function Search({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.search;
  return (
    <>
      <PageHeader
        kicker={'YOU / ALL ' + data.posts.length + ' PAPERS'}
        h1a="Search"
        h1b=""
        lede="Titles, keywords and authors across the whole archive."
        sideLabel="RISING KEYWORDS"
        side={risingKeywords(data.tags)}
        accent={accent}
      />
      <ListSection
        page="search"
        items={pageItems('search', data, today)}
        config={PAGE_CONFIG.search}
        title="Results"
        unit="papers"
        today={today}
        runs={data.runs}
        accent={accent}
        emptyText="Type a keyword, a word from a title, or an author."
      />
    </>
  );
}
