import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import type { SideRow } from '../components/SidePanel';
import { PAGE_CONFIG, pageItems } from '../lib/listEngine';
import { useToday } from '../lib/today';
import { PAGE_ACCENT } from '../lib/tokens';
import type { Tool } from '../lib/types';
import type { PageProps } from './common';

/** "BY CATEGORY": the three largest categories (first seen first on a tie) with one tool as an example. */
export function toolCategories(tools: Tool[], color: string): SideRow[] {
  const c = new Map<string, number>();
  for (const t of tools) c.set(t.category, (c.get(t.category) ?? 0) + 1);
  return [...c.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k, n]) => ({ big: n, unit: n === 1 ? 'TOOL' : 'TOOLS', color, main: k, sub: 'for example ' + tools.find((t) => t.category === k)!.name }));
}

export function Tools({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.tools;
  return (
    <>
      <PageHeader
        kicker={'BROWSE / ' + data.tools.length + ' TOOLS'}
        h1a="Open"
        h1b=" source tools"
        lede="Frameworks, libraries and utilities for the five fields, with what each does and where its code lives."
        sideLabel="BY CATEGORY"
        side={toolCategories(data.tools, accent)}
        accent={accent}
      />
      <ListSection page="tools" items={pageItems('tools', data, today)} config={PAGE_CONFIG.tools} title="All tools" unit="tools" today={today} runs={data.runs} accent={accent} />
    </>
  );
}
