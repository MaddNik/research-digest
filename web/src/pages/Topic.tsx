import { LineChart } from '../components/charts/LineChart';
import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import type { SideRow } from '../components/SidePanel';
import { fmtDay } from '../lib/dates';
import { tagTitle } from '../lib/entries';
import { configFor, pageItems } from '../lib/listEngine';
import { useToday } from '../lib/today';
import { FIELD_COLOR, FIELD_LABEL, FIELD_SHORT, PAGE_ACCENT, type Field } from '../lib/tokens';
import type { SiteIndex } from '../lib/types';
import { dayYear, firstRun, tagIndex, type PageProps } from './common';

const desc = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);

/** The field's keywords by use, most first; ties keep the order first seen from the newest post. */
export function topKeywords(data: SiteIndex, field: Field): [string, number][] {
  const c = new Map<string, number>();
  const posts = data.posts.filter((p) => p.field === field).sort((a, b) => desc(a.date, b.date) || desc(a.title, b.title));
  for (const p of posts) for (const t of p.tags) c.set(t, (c.get(t) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1]);
}

/**
 * Kicker, two-tone title, lede and "MOST USED KEYWORDS" of a topic page (the FHE page passes its own lede),
 * then the field's papers per run (the mockup's field chart, R26).
 */
export function TopicHeader({ data, field, lede }: { data: SiteIndex; field: Field; lede: string }) {
  const n = data.posts.filter((p) => p.field === field).length;
  const first = firstRun(data);
  const words = FIELD_LABEL[field].split(' ');
  const ti = tagIndex(data.tags);
  const side: SideRow[] = topKeywords(data, field)
    .slice(0, 3)
    .map(([tag, count]) => {
      const t = ti.get(tag);
      return { big: count, unit: 'PAPERS', color: FIELD_COLOR[field], main: tagTitle(t ?? { tag, label: tag }), sub: t ? 'last used ' + dayYear(t.last) : 'keyword' };
    });
  const chartLabel = FIELD_SHORT[field] + ' papers per run';
  return (
    <>
      <PageHeader
        kicker={'TOPIC / ' + n + ' PAPERS SINCE ' + (first ? dayYear(first).toUpperCase() : '')}
        h1a={words[0]}
        h1b={words.length > 1 ? ' ' + words.slice(1).join(' ') : ''}
        lede={lede}
        sideLabel="MOST USED KEYWORDS"
        side={side}
        accent={PAGE_ACCENT[field]}
      />
      <div style={{ marginTop: '40px' }}>
        <LineChart
          series={[{ label: FIELD_SHORT[field], color: FIELD_COLOR[field], values: data.runs.map((r) => r.counts[field] ?? 0) }]}
          labels={data.runs.map((r) => fmtDay(r.date))}
          label={chartLabel}
          caption={chartLabel}
          height={204}
        />
      </div>
    </>
  );
}

/** A field page other than FHE: header and every paper of the field. */
export function Topic({ data, field }: PageProps & { field: Field }) {
  const today = useToday();
  return (
    <>
      <TopicHeader data={data} field={field} lede={'Every ' + FIELD_SHORT[field] + ' paper on file, newest first. Filter by keyword or search within the field.'} />
      <ListSection
        page={field}
        items={pageItems(field, data, today)}
        config={configFor(field)}
        title={'All ' + FIELD_SHORT[field] + ' papers'}
        unit="papers"
        today={today}
        runs={data.runs}
        accent={PAGE_ACCENT[field]}
      />
    </>
  );
}
