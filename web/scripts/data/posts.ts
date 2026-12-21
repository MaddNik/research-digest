import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { FIELDS, type Field } from '../../src/lib/tokens';
import type { Post, Run, TagStat } from '../../src/lib/types';

const BASE = '/research-digest/';
const NAME = /^(\d{4}-\d{2}-\d{2})-(.+)\.md$/;

export interface PostSource {
  post: Post;
  /** Markdown body, front matter removed. */
  body: string;
  /** Set when an older post shared its file-name slug with a newer one and got a date suffix. */
  renamedFrom?: string;
}

function requireString(data: Record<string, unknown>, key: string, file: string): string {
  const v = data[key];
  if (typeof v !== 'string' || !v.trim()) throw new Error(`${file}: missing front matter "${key}"`);
  return v;
}

function parsePost(file: string, text: string): PostSource {
  const m = NAME.exec(file);
  if (!m) throw new Error(`${file}: file name must be YYYY-MM-DD-<slug>.md`);
  const [, date, slug] = m;
  const { data, content } = matter(text);
  const cats = data.categories;
  const field = Array.isArray(cats) ? cats[0] : undefined;
  if (!(FIELDS as readonly unknown[]).includes(field)) {
    throw new Error(`${file}: category ${JSON.stringify(field)} is not one of ${FIELDS.join(', ')}`);
  }
  const tags = data.tags;
  if (!Array.isArray(tags) || tags.length === 0 || tags.some((t) => typeof t !== 'string' || !t.trim())) {
    throw new Error(`${file}: missing front matter "tags"`);
  }
  return {
    post: {
      slug,
      url: `${BASE}posts/${slug}/`,
      title: requireString(data, 'title', file),
      date,
      field: field as Field,
      tags,
      link: requireString(data, 'link', file),
      byline: requireString(data, 'byline', file),
      desc: requireString(data, 'description', file),
    },
    body: content.trim(),
  };
}

/**
 * Every post with its markdown body, newest run first, then by slug. Throws naming the file on bad front matter.
 * Slugs stay unique: the newest post keeps `<slug>`, each older post with the same slug becomes `<slug>-<date>`.
 */
export function readPostSources(root: string): PostSource[] {
  const dir = join(root, '_posts');
  const sources = readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => parsePost(f, readFileSync(join(dir, f), 'utf8')))
    .sort((a, b) => b.post.date.localeCompare(a.post.date) || a.post.slug.localeCompare(b.post.slug));
  const seen = new Set<string>();
  for (const s of sources) {
    if (seen.has(s.post.slug)) {
      s.renamedFrom = s.post.slug;
      s.post.slug = `${s.post.slug}-${s.post.date}`;
      s.post.url = `${BASE}posts/${s.post.slug}/`;
    }
    seen.add(s.post.slug);
  }
  return sources;
}

export function readPosts(root: string): Post[] {
  return readPostSources(root).map((s) => s.post);
}

function zeroCounts(): Record<Field, number> {
  return Object.fromEntries(FIELDS.map((f) => [f, 0])) as Record<Field, number>;
}

/** One entry per run date, oldest first, with papers per field. */
export function buildRuns(posts: Post[]): Run[] {
  const byDate = new Map<string, Record<Field, number>>();
  for (const p of posts) {
    let counts = byDate.get(p.date);
    if (!counts) byDate.set(p.date, (counts = zeroCounts()));
    counts[p.field]++;
  }
  return [...byDate.keys()].sort().map((date) => ({ date, counts: byDate.get(date)! }));
}

/** Tag stats sorted by count (then tag): recent = last 4 runs, before = the 4 runs before those. */
export function buildTags(posts: Post[], runs: Run[], tagNames: Record<string, string>): TagStat[] {
  const dates = runs.map((r) => r.date);
  const recentRuns = new Set(dates.slice(-4));
  const beforeRuns = new Set(dates.slice(-8, -4));
  const acc = new Map<string, { count: number; fields: Record<Field, number>; last: string; recent: number; before: number }>();
  for (const p of posts) {
    for (const tag of new Set(p.tags)) {
      let a = acc.get(tag);
      if (!a) acc.set(tag, (a = { count: 0, fields: zeroCounts(), last: '', recent: 0, before: 0 }));
      a.count++;
      a.fields[p.field]++;
      if (p.date > a.last) a.last = p.date;
      if (recentRuns.has(p.date)) a.recent++;
      if (beforeRuns.has(p.date)) a.before++;
    }
  }
  return [...acc.entries()]
    .map(([tag, a]) => ({
      tag,
      label: tagNames[tag] ?? tag,
      count: a.count,
      field: FIELDS.reduce((best, f) => (a.fields[f] > a.fields[best] ? f : best), FIELDS[0]),
      last: a.last,
      recent: a.recent,
      before: a.before,
    }))
    .sort((x, y) => y.count - x.count || x.tag.localeCompare(y.tag));
}
