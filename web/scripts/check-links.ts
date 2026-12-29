/**
 * Internal link check of a built dist: every href and src in every HTML file (including the meta refresh
 * targets of the redirect stubs), every URL in feed.xml and sitemap.xml, the image and link targets inside
 * the deep summary documents (data/summaries/*.json), and every route and rail entry of the app must
 * resolve to a file in dist. External URLs are ignored; links on https://maddnik.github.io/research-digest/
 * count as internal. Exits non-zero with the list when anything is broken.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';
import type { SummaryDoc } from '../src/lib/types';
import { BASE, NAV, ROUTES, href } from '../src/routes';
import { SITE_URL } from './build-routes';

const ORIGIN = new URL(SITE_URL).origin;

/** All files under `dir`, as paths relative to it with '/' separators. */
function walk(dir: string, base = dir, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, base, out);
    else out.push(relative(base, full).split(sep).join('/'));
  }
  return out;
}

/** The URL path a dist file is served at ('posts/x/index.html' -> '/research-digest/posts/x/index.html'). */
const servedAt = (rel: string) => BASE + rel;

/**
 * The internal pathname `ref` points to from a page served at `from`, or null for an external URL,
 * a bare fragment or an empty value.
 */
function target(ref: string, from: string): string | null {
  const v = ref.trim();
  if (!v || v.startsWith('#')) return null;
  let u: URL;
  try {
    u = new URL(v, ORIGIN + from);
  } catch {
    return v;
  }
  if (u.origin !== ORIGIN) return null;
  return u.pathname;
}

/** Whether `pathname` resolves to a file in dist: the file, or `<dir>/index.html` for a directory. */
function exists(dist: string, pathname: string): boolean {
  if (!pathname.startsWith(BASE)) return false;
  let rel: string;
  try {
    rel = decodeURIComponent(pathname.slice(BASE.length));
  } catch {
    return false;
  }
  const file = join(dist, rel);
  if (rel === '' || rel.endsWith('/')) return existsSync(join(file, 'index.html'));
  return existsSync(file) && (statSync(file).isFile() || existsSync(join(file, 'index.html')));
}

/** href and src values of an HTML document, plus the URL of a meta refresh. */
function htmlRefs(html: string): string[] {
  const doc = parse(html);
  const refs: string[] = [];
  for (const el of doc.querySelectorAll('[href], [src]')) {
    for (const a of ['href', 'src']) {
      const v = el.getAttribute(a);
      if (v !== undefined) refs.push(v);
    }
  }
  for (const m of doc.querySelectorAll('meta[http-equiv="refresh"]')) {
    const url = /url=(.*)$/i.exec(m.getAttribute('content') ?? '');
    if (url) refs.push(url[1]);
  }
  return refs;
}

/** URLs in an Atom feed or sitemap: `<loc>` text and `href` attributes. */
function xmlRefs(xml: string): string[] {
  const unesc = (s: string) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  return [...xml.matchAll(/<loc>([^<]*)<\/loc>|\shref="([^"]*)"/g)].map((m) => unesc(m[1] ?? m[2]));
}

/** Broken internal links in `dist`, one line each: "<where>: <link>". Empty means every link resolves. */
export function checkLinks(dist: string): string[] {
  const broken: string[] = [];
  const check = (where: string, from: string, refs: string[]) => {
    for (const ref of refs) {
      const path = target(ref, from);
      if (path !== null && !exists(dist, path)) broken.push(`${where}: ${ref}` + (path === ref ? '' : ` (${path})`));
    }
  };

  for (const rel of walk(dist)) {
    const from = servedAt(rel);
    if (rel.endsWith('.html')) check(rel, from, htmlRefs(readFileSync(join(dist, rel), 'utf8')));
    else if (rel === 'feed.xml' || rel === 'sitemap.xml') check(rel, from, xmlRefs(readFileSync(join(dist, rel), 'utf8')));
    else if (/^data\/summaries\/[^/]+\.json$/.test(rel)) {
      const doc = JSON.parse(readFileSync(join(dist, rel), 'utf8')) as SummaryDoc;
      const html = doc.sections.map((s) => s.heading + s.html).join('\n');
      // Relative links in a document resolve against the reader page.
      const pictures = doc.story?.chapters.flatMap((c) => (c.picture?.type === 'figure' ? [c.picture.src] : [])) ?? [];
      check(rel, `${BASE}summaries/${doc.slug}/`, [...htmlRefs(html), ...pictures]);
    }
  }

  // The app's own links: route table (readers expanded from the index) and rail.
  const routes = ROUTES.filter((r) => !r.path.includes(':')).map((r) => href(r.path));
  const indexFile = join(dist, 'data', 'index.json');
  const sums = existsSync(indexFile) ? (JSON.parse(readFileSync(indexFile, 'utf8')) as { sums: { url: string }[] }).sums.map((s) => s.url) : [];
  const nav = NAV.flatMap((e) => ('href' in e ? [e.href] : []));
  check('routes', BASE, [...routes, ...sums, ...nav]);

  return broken;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dist = resolve(process.argv[2] ?? join(resolve(fileURLToPath(import.meta.url), '../..'), 'dist'));
  const broken = checkLinks(dist);
  if (broken.length) {
    console.error(`check-links: ${broken.length} broken internal link(s) in ${dist}:`);
    for (const b of broken) console.error('  ' + b);
    process.exit(1);
  }
  console.log(`check-links: no broken internal links in ${dist}`);
}
