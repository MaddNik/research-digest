import { useMemo } from 'preact/hooks';
import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import type { SideRow } from '../components/SidePanel';
import { tagEntry, tagTitle } from '../lib/entries';
import { PAGE_CONFIG, resolveWindow } from '../lib/listEngine';
import { buildTags } from '../lib/tags';
import { useToday } from '../lib/today';
import { FIELD_COLOR, PAGE_ACCENT } from '../lib/tokens';
import type { TagStat } from '../lib/types';
import { useListState } from '../lib/urlState';
import { tagNames, type PageProps } from './common';

/** "RISING": the three keywords whose use in the last 4 runs grew most over the 4 runs before. */
export function risingTags(tags: TagStat[]): SideRow[] {
  return [...tags]
    .sort((a, b) => b.recent - b.before - (a.recent - a.before))
    .slice(0, 3)
    .map((t) => {
      const rise = t.recent - t.before;
      return { big: (rise >= 0 ? '+' : '') + rise, unit: 'PAPERS', color: FIELD_COLOR[t.field], main: tagTitle(t), sub: t.before + ' to ' + t.recent + ', last 4 runs vs 4 before' };
    });
}

/** Keywords, with their stats rebuilt from the papers inside the date window (recent and before stay on the global runs). */
export function Tags({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.tags;
  const state = useListState('tags');
  const runDates = data.runs.map((r) => r.date);
  const { from, to } = resolveWindow(state[0], PAGE_CONFIG.tags, today, runDates, []);
  const names = useMemo(() => tagNames(data.tags), [data]);
  const stats = useMemo(
    () => (from || to ? buildTags(data.posts.filter((p) => (!from || p.date >= from) && (!to || p.date <= to)), data.runs, names) : data.tags),
    [data, names, from, to],
  );
  const items = useMemo(() => stats.map(tagEntry), [stats]);
  return (
    <>
      <PageHeader
        kicker={'BROWSE / ' + stats.length + ' KEYWORDS'}
        h1a="Tags"
        h1b=""
        lede="Every keyword used on a paper. Sort by use or by what is rising, filter by field, and open one to see its papers in the archive."
        sideLabel="RISING"
        side={risingTags(stats)}
        accent={accent}
      />
      <ListSection
        page="tags"
        items={items}
        config={PAGE_CONFIG.tags}
        title="All keywords"
        unit="keywords"
        today={today}
        runs={data.runs}
        accent={accent}
        searchLabel="Search keywords"
        state={state}
      />
    </>
  );
}
