/**
 * Analytics, the mockup's `<!-- ===== ANALYTICS ===== -->` block in its order: figures, Papers per run,
 * Runs by field, Field share by month, Sources, Keyword trends, Papers by field, Random paper from this run.
 * Heatmap cells and keyword trends open the archive with its URL list state; the random paper opens the panel.
 */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { HBar } from '../components/charts/HBar';
import { Heatmap } from '../components/charts/Heatmap';
import { LineChart } from '../components/charts/LineChart';
import { ShareBars, type ShareRow } from '../components/charts/ShareBars';
import { Sparkline } from '../components/charts/Sparkline';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { openPaper } from '../components/PaperPanel';
import type { SideRow } from '../components/SidePanel';
import { fmtDay, MON, MONTHS } from '../lib/dates';
import { tagTitle } from '../lib/entries';
import { risingTags } from '../lib/tags';
import { useToday } from '../lib/today';
import { FIELDS, FIELD_COLOR, FIELD_LABEL, FIELD_SHORT, PAGE_ACCENT, type Field } from '../lib/tokens';
import type { Post } from '../lib/types';
import { defaultQuery, serializeQuery } from '../lib/urlState';
import { href, navigate, onLinkClick } from '../routes';
import { dayYear, firstRun, isUpcoming, type PageProps } from './common';

const MONO = "'DM Mono', monospace";
const LINE_LABEL = 'Papers per weekly run by field';

/** Archive URL with the given list state over the archive defaults (Task 6 URL state). */
function archiveHref(patch: { pre?: string; from?: string; to?: string; pills?: Record<string, string> }): string {
  const d = defaultQuery('archive');
  const q = { ...d, ...patch, pills: { ...d.pills, ...patch.pills } };
  return href('/archives/') + serializeQuery(q, 'archive', '');
}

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

/** Month rows of the share chart, oldest first. */
export function shareRows(posts: Post[]): ShareRow[] {
  const keys = [...new Set(posts.map((p) => p.date.slice(0, 7)))].sort();
  return keys.map((k) => {
    const ps = posts.filter((p) => p.date.slice(0, 7) === k);
    const m = +k.slice(5, 7) - 1;
    return {
      key: k,
      label: MON[m] + ' ' + k.slice(2, 4),
      total: ps.length,
      segs: FIELDS.map((f) => {
        const n = ps.filter((p) => p.field === f).length;
        return { key: f, n, color: FIELD_COLOR[f], title: FIELD_SHORT[f] + ', ' + MONTHS[m] + ': ' + n + ' of ' + ps.length + ' (' + Math.round((100 * n) / ps.length) + '%)' };
      }).filter((g) => g.n),
    };
  });
}

function Section({ id, title, note, mono, children, style }: { id: string; title: string; note: string; mono?: boolean; children: ComponentChildren; style?: Record<string, string> }) {
  return (
    <section aria-labelledby={id} style={{ minWidth: 0, ...style }}>
      <div
        style={
          mono
            ? { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid #1E2024' }
            : { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', marginBottom: '16px' }
        }
      >
        <h2 id={id} style={{ margin: 0, fontSize: mono ? '22px' : '26px', fontWeight: 400, letterSpacing: '-0.02em' }}>
          {title}
        </h2>
        <span style={mono ? { fontFamily: MONO, fontSize: '11px', letterSpacing: '0.1em', color: '#8A909A', textAlign: 'right' } : { fontSize: '13px', color: '#8A909A' }}>{note}</span>
      </div>
      {children}
    </section>
  );
}

const ROW2 = { display: 'flex', flexWrap: 'wrap', gap: '48px', marginTop: '64px' };

export function Analytics({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.stats;
  const [hidden, setHidden] = useState<Field[]>([]);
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

  const runLabels = runs.map((r) => fmtDay(r.date));
  const series = FIELDS.map((f) => ({ label: FIELD_SHORT[f], color: FIELD_COLOR[f], values: runs.map((r) => r.counts[f] ?? 0), off: hidden.includes(f) }));
  const toggle = (i: number) => {
    const f = FIELDS[i];
    setHidden((h) => (h.includes(f) ? h.filter((x) => x !== f) : [...h, f]));
  };

  const heatRows = FIELDS.map((f) => ({ key: f, label: FIELD_SHORT[f], color: FIELD_COLOR[f], total: totals[f], values: runs.map((r) => r.counts[f] ?? 0) }));

  const sc = new Map<string, number>();
  for (const p of posts) sc.set(sourceOf(p.link), (sc.get(sourceOf(p.link)) ?? 0) + 1);
  const smax = Math.max(1, ...sc.values());
  const sources = [...sc.entries()].sort((a, b) => b[1] - a[1]);

  const last8 = runs.slice(-8).map((r) => r.date);
  const trend = risingTags(data.tags, 8).map((t) => ({
    t,
    weeks: last8.map((d) => posts.filter((p) => p.date === d && p.tags.includes(t.tag)).length),
    href: archiveHref({ pills: { tag: t.tag } }),
  }));

  const tmax = Math.max(1, ...FIELDS.map((f) => totals[f]));
  const week = posts.filter((p) => p.date === latest);
  // Random paper: a shuffled order of the run, drawn once per page load; each press shows the next one,
  // so every paper appears once before any repeats.
  const [order] = useState(() => shuffledOrder(week.length));
  const [pos, setPos] = useState(0);
  const pk = week.length ? week[order[pos % week.length] ?? 0] : null;

  return (
    <>
      <PageHeader
        kicker={'BROWSE / ' + total + ' PAPERS / ' + runs.length + ' RUNS'}
        h1a="Analytics"
        h1b=""
        lede={'Charts over every paper since ' + (first ? dayYear(first) : '') + ': papers per run, fields, sources and keyword trends. Click a chart to open the matching papers.'}
        sideLabel="LARGEST FIELDS"
        side={side}
        accent={accent}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px', padding: '36px 0 44px' }}>
        {figures.map((f) => (
          <div key={f.cap}>
            <div style={{ fontSize: '44px', fontWeight: 300, letterSpacing: '-0.03em' }}>{f.n}</div>
            <div style={{ marginTop: '6px', fontSize: '13px', color: '#A9AEB6' }}>{f.cap}</div>
          </div>
        ))}
      </div>

      <Section id="an-runs" title="Papers per run" note="Click a field to hide it. Hover for counts.">
        <LineChart series={series} labels={runLabels} label={LINE_LABEL} onToggle={toggle} />
      </Section>

      <Section id="an-heat" title="Runs by field" note="One cell per run. Brighter means more papers. Click a cell to open that run in the archive." style={{ marginTop: '64px' }}>
        <Heatmap rows={heatRows} dates={runs.map((r) => r.date)} label="Runs by field" cellHref={runFieldHref} onPick={(f, d) => navigate(runFieldHref(f, d))} />
      </Section>

      <div style={ROW2}>
        <Section id="an-share" title="Field share by month" note="SHARE OF PAPERS" mono style={{ flex: '3 1 460px' }}>
          <ShareBars rows={shareRows(posts)} legend={FIELDS.map((f) => ({ label: FIELD_SHORT[f], color: FIELD_COLOR[f] }))} label="Field share by month" />
        </Section>
        <Section id="an-src" title="Sources" note="WHERE PAPERS COME FROM" mono style={{ flex: '2 1 300px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '18px' }}>
            {sources.map(([k, n]) => (
              <HBar key={k} label={k} n={n} note={Math.round((100 * n) / total) + '%'} width={((100 * n) / smax).toFixed(1) + '%'} color="#C4C8CE" />
            ))}
          </div>
        </Section>
      </div>

      <div style={ROW2}>
        <Section id="an-trend" title="Keyword trends" note="LAST 4 RUNS VS 4 BEFORE" mono style={{ flex: '1 1 420px' }}>
          {trend.map(({ t, weeks, href: to }) => {
            const color = FIELD_COLOR[t.field];
            return (
              <a
                key={t.tag}
                class="rt-row rt-trend"
                href={to}
                onClick={onLinkClick}
                title={tagTitle(t) + ': ' + t.before + ' in the 4 runs before, ' + t.recent + ' in the last 4 runs'}
                style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '11px 8px', margin: '0 -8px', borderBottom: '1px solid #1E2024', textDecoration: 'none', fontFamily: 'Sora, sans-serif', color: '#ECEDEF', borderRadius: '6px' }}
              >
                <span style={{ flex: '0 0 auto', width: '6px', height: '6px', borderRadius: '50%', background: color }} />
                <span style={{ flex: '1 1 auto', minWidth: 0, fontSize: '14px' }}>{tagTitle(t)}</span>
                <Sparkline values={weeks} color={color} />
                <span style={{ flex: '0 0 64px', textAlign: 'right', fontFamily: MONO, fontSize: '12px', color: '#A9AEB6' }}>
                  {t.before} to <span style={{ color: '#ECEDEF' }}>{t.recent}</span>
                </span>
              </a>
            );
          })}
        </Section>
        <Section id="an-tot" title="Papers by field" note={'SINCE ' + (first ? dayYear(first).toUpperCase() : '')} mono style={{ flex: '1 1 340px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '18px' }}>
            {FIELDS.map((f) => (
              <HBar key={f} label={FIELD_SHORT[f]} n={totals[f]} width={((100 * totals[f]) / tmax).toFixed(1) + '%'} color={FIELD_COLOR[f]} />
            ))}
          </div>
          {pk && (
            <div data-random style={{ marginTop: '36px', padding: '22px', border: '1px dashed #2A2D33', borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{ fontFamily: MONO, fontSize: '11px', letterSpacing: '0.12em', color: '#8A909A' }}>RANDOM PAPER FROM THIS RUN</span>
                <button
                  type="button"
                  class="rt-o"
                  aria-label="Another random paper"
                  onClick={() => setPos((i) => (i + 1) % Math.max(1, week.length))}
                  style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'transparent', border: '1px solid #2A2D33', color: '#A9AEB6', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Icon name="shuffle" size={18} />
                </button>
              </div>
              <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: MONO, fontSize: '11px', letterSpacing: '0.12em', color: FIELD_COLOR[pk.field] }}>
                <span style={{ flex: '0 0 6px', width: '6px', height: '6px', borderRadius: '50%', background: FIELD_COLOR[pk.field] }} />
                {FIELD_SHORT[pk.field].toUpperCase()}
              </div>
              <button
                type="button"
                class="rt-pick"
                data-pick
                onClick={() => openPaper(pk.slug)}
                style={{ display: 'block', marginTop: '8px', padding: 0, background: 'none', border: 0, textAlign: 'left', cursor: 'pointer', color: '#ECEDEF', fontFamily: 'Sora, sans-serif', fontSize: '16px', lineHeight: 1.45, fontWeight: 500 }}
              >
                {pk.title}
              </button>
            </div>
          )}
        </Section>
      </div>
    </>
  );
}
