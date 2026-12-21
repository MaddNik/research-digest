/**
 * Keyword statistics from posts. Pure (no fs), so the build and the tags page (which rebuilds the
 * stats for its date window) share it. Ported from the mockup's tag index (TI) in template_main.html.
 */
import type { Post, Run, TagStat } from './types';

const desc = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);

/**
 * Tag stats sorted by count (then tag). `recent` counts posts in the last 4 of `runs`, `before` the 4 runs
 * before those (always the global runs, also when `posts` is a date window). A post counts once per tag.
 * Posts are read in the mockup's order (date, then title, both descending): a tie between fields goes to
 * the field seen first, and `latestTitle` is the last title read on the tag's newest date.
 */
export function buildTags(posts: Post[], runs: Run[], tagNames: Record<string, string>): TagStat[] {
  const dates = runs.map((r) => r.date);
  const recentRuns = new Set(dates.slice(-4));
  const beforeRuns = new Set(dates.slice(-8, -4));
  const ordered = [...posts].sort((a, b) => desc(a.date, b.date) || desc(a.title, b.title));
  const acc = new Map<
    string,
    { count: number; fields: Map<string, number>; first: string; last: string; latestTitle: string; recent: number; before: number }
  >();
  for (const p of ordered) {
    for (const tag of new Set(p.tags)) {
      let a = acc.get(tag);
      if (!a) acc.set(tag, (a = { count: 0, fields: new Map(), first: p.date, last: p.date, latestTitle: '', recent: 0, before: 0 }));
      a.count++;
      a.fields.set(p.field, (a.fields.get(p.field) ?? 0) + 1);
      if (p.date < a.first) a.first = p.date;
      if (p.date > a.last) a.last = p.date;
      if (p.date === a.last) a.latestTitle = p.title;
      if (recentRuns.has(p.date)) a.recent++;
      if (beforeRuns.has(p.date)) a.before++;
    }
  }
  return [...acc.entries()]
    .map(([tag, a]) => {
      // Stable sort keeps first-seen order among equal counts, as the mockup's Object.keys(o.f).sort(...).
      const fields = [...a.fields.entries()]
        .map(([field, n]) => ({ field: field as TagStat['field'], n }))
        .sort((x, y) => y.n - x.n);
      return {
        tag,
        label: tagNames[tag] ?? tag,
        count: a.count,
        field: fields[0].field,
        fields,
        first: a.first,
        last: a.last,
        latestTitle: a.latestTitle,
        recent: a.recent,
        before: a.before,
      };
    })
    .sort((x, y) => y.count - x.count || x.tag.localeCompare(y.tag));
}

/**
 * The mockup's keyword trend (build_data.py `trend`): of the 40 keywords used most in the last 4 runs,
 * those used at least 3 times there, ordered by the rise over the 4 runs before, then by recent use;
 * the first `k`.
 */
export function risingTags(tags: TagStat[], k: number): TagStat[] {
  return [...tags]
    .sort((a, b) => b.recent - a.recent)
    .slice(0, 40)
    .filter((t) => t.recent >= 3)
    .sort((a, b) => b.recent - b.before - (a.recent - a.before) || b.recent - a.recent)
    .slice(0, k);
}
