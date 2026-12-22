import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { parse as parseYaml } from 'yaml';
import { BASE } from '../../src/lib/base';
import { FIELDS, type Field } from '../../src/lib/tokens';
import type { Post, Run } from '../../src/lib/types';
import { checkLink } from './links';

const NAME = /^(\d{4}-\d{2}-\d{2})-(.+)\.md$/;

export interface PostSource {
  post: Post;
  /** Markdown body, front matter removed. */
  body: string;
  /** Set when an older post shared its file-name slug with a newer one and got a date suffix. */
  renamedFrom?: string;
}

/** A flat YAML map of _data as strings; {} when the file is missing. */
export function readStringMap(root: string, name: string): Record<string, string> {
  const file = join(root, '_data', name);
  if (!existsSync(file)) return {};
  return Object.fromEntries(Object.entries(parseYaml(readFileSync(file, 'utf8')) ?? {}).map(([k, v]) => [k, String(v)]));
}

/** Keyword variant to merged tag. Throws on a tag that is itself a variant, since merging is a single step. */
export function readTagAliases(root: string): Record<string, string> {
  const aliases = readStringMap(root, 'tag_aliases.yml');
  const chained = Object.values(aliases).find((tag) => tag in aliases);
  if (chained) throw new Error(`tag_aliases.yml: "${chained}" is both a variant and a merged tag`);
  return aliases;
}

function requireString(data: Record<string, unknown>, key: string, file: string): string {
  const v = data[key];
  if (typeof v !== 'string' || !v.trim()) throw new Error(`${file}: missing front matter "${key}"`);
  return v;
}

function parsePost(file: string, text: string, aliases: Record<string, string>): PostSource {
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
      tags: [...new Set<string>(tags.map((t) => aliases[t] ?? t))],
      link: checkLink(requireString(data, 'link', file), file, 'front matter "link"', false),
      byline: requireString(data, 'byline', file),
      desc: requireString(data, 'description', file),
      ...(data.pick ? { pick: requireString(data, 'pick', file) } : {}),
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
  const aliases = readTagAliases(root);
  const sources = readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => parsePost(f, readFileSync(join(dir, f), 'utf8'), aliases))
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

export { buildTags } from '../../src/lib/tags';
