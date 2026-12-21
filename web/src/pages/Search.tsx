import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import type { SideRow } from '../components/SidePanel';
import { tagTitle } from '../lib/entries';
import { PAGE_CONFIG, pageItems } from '../lib/listEngine';
import { risingTags } from '../lib/tags';
import { useToday } from '../lib/today';
import { FIELD_COLOR, PAGE_ACCENT } from '../lib/tokens';
import type { TagStat } from '../lib/types';
import type { PageProps } from './common';

/** "RISING KEYWORDS": the first 3 of the keyword trend (`risingTags`, shared with Analytics). */
export function risingKeywords(tags: TagStat[]): SideRow[] {
  return risingTags(tags, 3).map((t) => ({ big: t.recent, unit: 'PAPERS', color: FIELD_COLOR[t.field], main: tagTitle(t), sub: 'in the last 4 runs' }));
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
