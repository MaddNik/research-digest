import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import { useLists } from '../lib/bookmarks';
import { PAGE_CONFIG } from '../lib/listEngine';
import { savedEntries } from '../lib/saved';
import { useToday } from '../lib/today';
import { PAGE_ACCENT } from '../lib/tokens';
import type { PageProps } from './common';

/** Bookmarks and the reading list from `rt_lists`: papers, deep summaries and tools. */
export function MyResearch({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.saved;
  const [lists] = useLists();
  const nSaved = Object.keys(lists.saved).length;
  const nToread = Object.keys(lists.toread).length;
  return (
    <>
      <PageHeader
        kicker="YOU / STORED IN THIS BROWSER"
        h1a="My"
        h1b=" research"
        lede="Bookmarked papers and a reading list."
        sideLabel="LISTS"
        side={[
          { big: nSaved, unit: 'ITEMS', color: accent, main: 'Bookmarked', sub: 'kept until you remove them' },
          { big: nToread, unit: 'ITEMS', color: accent, main: 'To read', sub: 'your reading list' },
        ]}
        accent={accent}
      />
      <ListSection
        page="saved"
        items={savedEntries(lists, data)}
        config={PAGE_CONFIG.saved}
        title="Saved items"
        unit="items"
        today={today}
        runs={data.runs}
        accent={accent}
        emptyText="Nothing saved yet. Use the bookmark or reading-list button on any paper, deep summary or tool."
      />
    </>
  );
}
