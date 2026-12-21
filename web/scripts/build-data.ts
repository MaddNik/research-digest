import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { parse as parseYaml } from 'yaml';
import type { SiteIndex } from '../src/lib/types';
import { buildRuns, buildTags, readPostSources } from './data/posts';

function readTagNames(root: string): Record<string, string> {
  const file = join(root, '_data', 'tag_names.yml');
  if (!existsSync(file)) return {};
  const data = parseYaml(readFileSync(file, 'utf8')) ?? {};
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)]));
}

/** Reads the Jekyll repo at `root` and writes out/data/index.json and out/data/bodies/<run-date>.json. */
export function buildData(root: string, out: string): SiteIndex {
  const sources = readPostSources(root);
  const posts = sources.map((s) => s.post);
  const runs = buildRuns(posts);
  const index: SiteIndex = {
    posts,
    runs,
    tags: buildTags(posts, runs, readTagNames(root)),
    confs: [],
    sums: [],
    tools: [],
    tfhe: [],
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
  return index;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const web = resolve(fileURLToPath(import.meta.url), '../..');
  const out = resolve(process.argv[2] ?? join(web, 'public'));
  const index = buildData(resolve(web, '..'), out);
  console.log(`build-data: ${index.posts.length} posts, ${index.runs.length} runs, ${index.tags.length} tags -> ${join(out, 'data')}`);
}
