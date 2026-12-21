import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { parse as parseYaml } from 'yaml';
import type { SiteIndex } from '../src/lib/types';
import { readConferences } from './data/conferences';
import { buildRuns, buildTags, readPostSources } from './data/posts';
import { readTfhe, readTools } from './data/resources';
import { parseSummary, readSummaries, summaryHtml, type MathStats } from './data/summaries';

export function readTagNames(root: string): Record<string, string> {
  const file = join(root, '_data', 'tag_names.yml');
  if (!existsSync(file)) return {};
  const data = parseYaml(readFileSync(file, 'utf8')) ?? {};
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)]));
}

export interface BuildResult {
  index: SiteIndex;
  /** Slugs given a date suffix because a newer post had the same slug. */
  renamed: string[];
  /** Formulas rendered in the deep summaries, and those kept as TeX because MathJax could not parse them. */
  maths: MathStats;
}

/** Reads the Jekyll repo at `root` and writes out/data/index.json, out/data/bodies/<run-date>.json and out/data/summaries/<slug>.json. */
export function buildData(root: string, out: string): BuildResult {
  const sources = readPostSources(root);
  const posts = sources.map((s) => s.post);
  const runs = buildRuns(posts);
  const index: SiteIndex = {
    posts,
    runs,
    tags: buildTags(posts, runs, readTagNames(root)),
    confs: readConferences(root),
    sums: readSummaries(root),
    tools: readTools(root),
    tfhe: readTfhe(root),
    builtAt: new Date().toISOString(),
  };

  const bodies = new Map<string, Record<string, string>>();
  for (const { post, body } of sources) {
    let run = bodies.get(post.date);
    if (!run) bodies.set(post.date, (run = {}));
    run[post.slug] = marked.parse(body, { async: false });
  }

  const dataDir = join(out, 'data');
  const bodyDir = join(dataDir, 'bodies');
  rmSync(bodyDir, { recursive: true, force: true });
  mkdirSync(bodyDir, { recursive: true });
  writeFileSync(join(dataDir, 'index.json'), JSON.stringify(index));
  for (const [date, run] of bodies) writeFileSync(join(bodyDir, `${date}.json`), JSON.stringify(run));

  const maths: MathStats = { formulas: 0, failed: 0 };
  const sumDir = join(dataDir, 'summaries');
  rmSync(sumDir, { recursive: true, force: true });
  mkdirSync(sumDir, { recursive: true });
  for (const s of index.sums) {
    const doc = parseSummary(summaryHtml(root, s.slug), s.slug, { root, stats: maths });
    writeFileSync(join(sumDir, `${s.slug}.json`), JSON.stringify(doc));
  }
  return { index, renamed: sources.filter((s) => s.renamedFrom).map((s) => s.post.slug), maths };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const web = resolve(fileURLToPath(import.meta.url), '../..');
  const out = resolve(process.argv[2] ?? join(web, 'public'));
  const { index, renamed, maths } = buildData(resolve(web, '..'), out);
  if (renamed.length) console.warn(`build-data: warning: repeated slugs renamed with a date suffix: ${renamed.join(', ')}`);
  console.log(`build-data: ${index.posts.length} posts, ${index.runs.length} runs, ${index.tags.length} tags, ${index.confs.length} conferences, ${index.sums.length} summaries, ${index.tools.length} tools, ${index.tfhe.length} TFHE resources (${maths.formulas} formulas, ${maths.failed} kept as TeX) -> ${join(out, 'data')}`);
}
