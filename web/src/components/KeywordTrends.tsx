import { archiveHref } from '../lib/archiveLink';
import { tagTitle } from '../lib/entries';
import { risingTags } from '../lib/tags';
import { FIELD_COLOR } from '../lib/tokens';
import type { Post, Run, TagStat } from '../lib/types';
import { onLinkClick } from '../routes';
import { Sparkline } from './charts/Sparkline';
import { Section } from './Section';

interface KeywordTrendsProps {
  /** Stats of the keywords in `posts`. */
  tags: TagStat[];
  posts: Post[];
  runs: Run[];
  /** Most rows shown. */
  count: number;
  style?: Record<string, string>;
}

/** Keywords used more in the last 4 runs than in the 4 before; each opens its papers in the archive. Nothing when none qualify. */
export function KeywordTrends({ tags, posts, runs, count, style }: KeywordTrendsProps) {
  const rising = risingTags(tags, count);
  if (!rising.length) return null;
  const last8 = runs.slice(-8).map((r) => r.date);
  return (
    <Section id="keyword-trends" title="Keyword trends" note="LAST 4 RUNS VS 4 BEFORE" mono style={style}>
      {rising.map((t) => {
        const color = FIELD_COLOR[t.field];
        return (
          <a
            key={t.tag}
            class="rt-row rt-trend"
            href={archiveHref({ pills: { tag: t.tag } })}
            onClick={onLinkClick}
            title={tagTitle(t) + ': ' + t.before + ' in the 4 runs before, ' + t.recent + ' in the last 4 runs'}
            style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '11px 8px', margin: '0 -8px', borderBottom: '1px solid #1E2024', textDecoration: 'none', fontFamily: 'Sora, sans-serif', color: '#ECEDEF', borderRadius: '6px' }}
          >
            <span style={{ flex: '0 0 auto', width: '6px', height: '6px', borderRadius: '50%', background: color }} />
            <span style={{ flex: '1 1 auto', minWidth: 0, fontSize: '14px' }}>{tagTitle(t)}</span>
            <Sparkline values={last8.map((d) => posts.filter((p) => p.date === d && p.tags.includes(t.tag)).length)} color={color} />
            <span style={{ flex: '0 0 64px', textAlign: 'right', fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#A9AEB6' }}>
              {t.before} to <span style={{ color: '#ECEDEF' }}>{t.recent}</span>
            </span>
          </a>
        );
      })}
    </Section>
  );
}
