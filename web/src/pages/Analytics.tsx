/**
 * Analytics: figures, Keyword trends, Runs by field, Sources and a random paper from the latest run.
 * Trends and heatmap cells open the archive with its URL list state; the random paper opens the panel.
 */
import { useState } from 'preact/hooks';
import { HBar } from '../components/charts/HBar';
import { Heatmap } from '../components/charts/Heatmap';
import { Icon } from '../components/Icon';
import { KeywordTrends } from '../components/KeywordTrends';
import { PageHeader } from '../components/PageHeader';
import { openPaper } from '../components/PaperPanel';
import { Section } from '../components/Section';
import type { SideRow } from '../components/SidePanel';
import { archiveHref } from '../lib/archiveLink';
import { useToday } from '../lib/today';
import { FIELDS, FIELD_COLOR, FIELD_LABEL, FIELD_SHORT, PAGE_ACCENT, type Field } from '../lib/tokens';
import type { Post } from '../lib/types';
import { navigate } from '../routes';
import { dayYear, firstRun, isUpcoming, type PageProps } from './common';

const MONO = "'DM Mono', monospace";
const TREND_ROWS = 12;

/** One run of one field: the run's window (from = to = run date) and the field pill. */
const runFieldHref = (field: string, date: string) => archiveHref({ pre: '', from: date, to: date, pills: { pill: field } });

/** Source of a paper link, as the mockup's `srcOf`. */
export function sourceOf(link: string): string {
  if (/arxiv\.org/.test(link)) return 'arXiv';
  if (/eprint\.iacr\.org/.test(link)) return 'IACR ePrint';
  if (/doi\.org|ieee|acm\.org|nature\.com|optica|spie|springer|wiley|sciencedirect/.test(link)) return 'Journals and publishers';
  return 'Other';
}

/** Indices 0..n-1 in a random order (Fisher-Yates); `random` returns [0, 1). */
export function shuffledOrder(n: number, random: () => number = Math.random): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const fieldTotals = (posts: Post[]) => Object.fromEntries(FIELDS.map((f) => [f, posts.filter((p) => p.field === f).length])) as Record<Field, number>;

/** A paper of the run, drawn from an order shuffled once per page load, so every paper shows once before any repeats. */
function RandomPaper({ week }: { week: Post[] }) {
  const [order] = useState(() => shuffledOrder(week.length));
  const [pos, setPos] = useState(0);
  const paper = week[order[pos % week.length]];
  if (!paper) return null;
  return (
    <div data-random style={{ marginTop: '36px', padding: '22px', border: '1px dashed #2A2D33', borderRadius: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <span style={{ fontFamily: MONO, fontSize: '11px', letterSpacing: '0.12em', color: '#8A909A' }}>RANDOM PAPER FROM THIS RUN</span>
        <button
          type="button"
          class="rt-o"
          aria-label="Another random paper"
          onClick={() => setPos((i) => i + 1)}
          style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'transparent', border: '1px solid #2A2D33', color: '#A9AEB6', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="shuffle" size={18} />
        </button>
      </div>
      <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: MONO, fontSize: '11px', letterSpacing: '0.12em', color: FIELD_COLOR[paper.field] }}>
        <span style={{ flex: '0 0 6px', width: '6px', height: '6px', borderRadius: '50%', background: FIELD_COLOR[paper.field] }} />
        {FIELD_SHORT[paper.field].toUpperCase()}
      </div>
      <button
        type="button"
        class="rt-pick"
        data-pick
        onClick={() => openPaper(paper.slug)}
        style={{ display: 'block', marginTop: '8px', padding: 0, background: 'none', border: 0, textAlign: 'left', cursor: 'pointer', color: '#ECEDEF', fontFamily: 'Sora, sans-serif', fontSize: '16px', lineHeight: 1.45, fontWeight: 500 }}
      >
        {paper.title}
      </button>
    </div>
  );
}

export function Analytics({ data }: PageProps) {
  const today = useToday();
  const { posts, runs } = data;
  const total = posts.length;
  const first = firstRun(data);
  const latest = runs[runs.length - 1]?.date ?? '';
  const totals = fieldTotals(posts);

  const side: SideRow[] = [...FIELDS]
    .sort((a, b) => totals[b] - totals[a])
    .slice(0, 3)
    .map((f) => ({ big: totals[f], unit: 'PAPERS', color: FIELD_COLOR[f], main: FIELD_LABEL[f], sub: Math.round((100 * totals[f]) / Math.max(1, total)) + '% of all papers' }));

  const figures = [
    { n: total, cap: 'papers since ' + (first ? dayYear(first) : '') },
    { n: runs.length, cap: 'weekly runs' },
    { n: data.sums.length, cap: 'deep summaries' },
    { n: data.confs.filter((c) => isUpcoming(c, today)).length, cap: 'upcoming conferences' },
  ];

  const heatRows = FIELDS.map((f) => ({ key: f, label: FIELD_SHORT[f], color: FIELD_COLOR[f], total: totals[f], values: runs.map((r) => r.counts[f] ?? 0) }));

  const bySource = new Map<string, number>();
  for (const p of posts) bySource.set(sourceOf(p.link), (bySource.get(sourceOf(p.link)) ?? 0) + 1);
  const sources = [...bySource.entries()].sort((a, b) => b[1] - a[1]);
  const most = Math.max(1, ...bySource.values());

  return (
    <>
      <PageHeader
        kicker={'BROWSE / ' + total + ' PAPERS / ' + runs.length + ' RUNS'}
        h1a="Analytics"
        h1b=""
        lede="Which keywords are rising, what each run covered, and where the papers come from. Click a keyword or a cell to open the matching papers."
        sideLabel="LARGEST FIELDS"
        side={side}
        accent={PAGE_ACCENT.stats}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px', padding: '36px 0 44px' }}>
        {figures.map((f) => (
          <div key={f.cap}>
            <div style={{ fontSize: '44px', fontWeight: 300, letterSpacing: '-0.03em' }}>{f.n}</div>
            <div style={{ marginTop: '6px', fontSize: '13px', color: '#A9AEB6' }}>{f.cap}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '48px' }}>
        <KeywordTrends tags={data.tags} posts={posts} runs={runs} count={TREND_ROWS} style={{ flex: '3 1 420px' }} />
        <Section id="an-src" title="Sources" note="WHERE PAPERS COME FROM" mono style={{ flex: '2 1 300px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '18px' }}>
            {sources.map(([k, n]) => (
              <HBar key={k} label={k} n={n} note={Math.round((100 * n) / total) + '%'} width={((100 * n) / most).toFixed(1) + '%'} color="#C4C8CE" />
            ))}
          </div>
          <RandomPaper week={posts.filter((p) => p.date === latest)} />
        </Section>
      </div>

      <Section id="an-heat" title="Runs by field" note="One cell per run. Brighter means more papers. Click a cell to open that run in the archive." style={{ marginTop: '64px' }}>
        <Heatmap rows={heatRows} dates={runs.map((r) => r.date)} label="Runs by field" cellHref={runFieldHref} onPick={(f, d) => navigate(runFieldHref(f, d))} />
      </Section>
    </>
  );
}
