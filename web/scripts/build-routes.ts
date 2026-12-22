/**
 * After `vite build`: the files GitHub Pages serves around the app. The app shell (dist/index.html) at
 * every route path and every deep summary reader (with its images), 404.html (the shell; the router shows
 * not found), small redirect stubs for the old Chirpy URLs (/posts/<slug>/, /tags/<tag>/,
 * /categories/, /categories/<field>/, /page<N>/), an Atom feed, a sitemap and the static vault pages.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Post, SiteIndex } from '../src/lib/types';
import { FIELDS } from '../src/lib/tokens';
import { BASE, ROUTES, SITE_OWNER, SITE_TITLE, archiveTagHref, docTitle, href, paperHref } from '../src/routes';

/** Absolute site URL, ending in '/'. */
export const SITE_URL = 'https://maddnik.github.io' + BASE;
/** Chirpy's `paginate` in _config.yml: the old home listed 10 posts per /page<N>/. */
const CHIRPY_PAGE_SIZE = 10;
/** Days before the latest run that the feed also covers. */
const FEED_DAYS = 30;

/** Characters XML 1.0 does not allow (C0 controls other than tab, newline and carriage return, U+FFFE, U+FFFF). */
const NOT_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;

/** Escapes text for an HTML or XML attribute or text node; characters XML does not allow are dropped. */
export const esc = (s: string) => s.replace(NOT_XML, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Jekyll's default `slugify`, as Chirpy used for tag and category paths ('tls-1.3' -> 'tls-1-3'). */
export const chirpySlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{M}\p{L}\p{Nd}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

/** Writes `html` to dist/<dir>/index.html. */
function page(dist: string, dir: string, html: string): void {
  mkdirSync(join(dist, dir), { recursive: true });
  writeFileSync(join(dist, dir, 'index.html'), html);
}

/** The shell with its `<title>` set, so the tab and link previews read right before the app runs. */
export const withTitle = (shell: string, title: string) => shell.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`);

interface StubMeta {
  title: string;
  desc?: string;
  /** Path under the base of the old URL, for canonical and og:url. */
  path?: string;
}

/** A redirect page: meta refresh, a one-line script that keeps Back working, and a link for readers without scripts. */
export function stub(target: string, meta: StubMeta): string {
  const url = meta.path ? SITE_URL + meta.path : '';
  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${esc(meta.title)} | ${SITE_TITLE}</title>`,
    meta.desc ? `<meta name="description" content="${esc(meta.desc)}">` : '',
    url ? `<link rel="canonical" href="${esc(url)}">` : '',
    url ? '<meta property="og:type" content="article">' : '',
    url ? `<meta property="og:site_name" content="${SITE_TITLE}">` : '',
    url ? `<meta property="og:title" content="${esc(meta.title)}">` : '',
    url && meta.desc ? `<meta property="og:description" content="${esc(meta.desc)}">` : '',
    url ? `<meta property="og:url" content="${esc(url)}">` : '',
    `<meta http-equiv="refresh" content="0; url=${esc(target)}">`,
    `<script>location.replace(${JSON.stringify(target).replace(/</g, '\\u003c')})</script>`,
  ].filter(Boolean);
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    ...head,
    '</head>',
    '<body style="background:#0E0F11;color:#ECEDEF;font-family:Sora,sans-serif">',
    `<p>This page has moved: <a href="${esc(target)}" style="color:#ECEDEF">${esc(meta.title)}</a>.</p>`,
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

const day = (iso: string, delta: number) => new Date(Date.parse(iso + 'T00:00:00Z') + delta * 86_400_000).toISOString().slice(0, 10);

/**
 * Atom feed: posts of the latest run and the 30 days before it, newest first, each linking to its stub. The feed's
 * <updated> is the latest run, else the newest post, else the build time (never empty).
 */
export function feed(index: SiteIndex): string {
  const latest = index.runs[index.runs.length - 1]?.date ?? '';
  const from = latest ? day(latest, -FEED_DAYS) : '';
  const posts = index.posts.filter((p) => p.date >= from).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const newest = latest || posts[0]?.date;
  const updated = newest ? `${newest}T00:00:00Z` : index.builtAt;
  const entry = (p: Post) => {
    const url = `${SITE_URL}posts/${p.slug}/`;
    return [
      '<entry>',
      `<title>${esc(p.title)}</title>`,
      `<link rel="alternate" type="text/html" href="${esc(url)}"/>`,
      `<id>${esc(url)}</id>`,
      `<published>${p.date}T00:00:00Z</published>`,
      `<updated>${p.date}T00:00:00Z</updated>`,
      `<category term="${esc(p.field)}"/>`,
      `<summary>${esc(p.desc)}</summary>`,
      '</entry>',
    ].join('');
  };
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    `<id>${SITE_URL}</id>`,
    `<title>${SITE_TITLE}</title>`,
    `<updated>${updated}</updated>`,
    `<author><name>${esc(SITE_OWNER)}</name><uri>${SITE_URL}</uri></author>`,
    `<link rel="self" type="application/atom+xml" href="${SITE_URL}feed.xml"/>`,
    `<link rel="alternate" type="text/html" href="${SITE_URL}"/>`,
    ...posts.map(entry),
    '</feed>',
    '',
  ].join('\n');
}

/** Route paths without parameters, relative to the base ('' for Home). */
const staticRoutes = () => ROUTES.filter((r) => !r.path.includes(':'));

/** Sitemap: every route, every deep summary reader and every post stub. */
export function sitemap(index: SiteIndex): string {
  const paths = [
    ...staticRoutes().map((r) => r.path.slice(1)),
    ...index.sums.map((s) => `summaries/${s.slug}/`),
    ...index.posts.map((p) => `posts/${p.slug}/`),
  ];
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((p) => `<url><loc>${esc(SITE_URL + p)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
}

/** Writes everything around the built app into `dist`; `root` is the Jekyll repo (summaries/, vault/). */
export function buildRoutes(dist: string, index: SiteIndex, root: string = resolve(fileURLToPath(import.meta.url), '../../..')): void {
  const shell = readFileSync(join(dist, 'index.html'), 'utf8');

  for (const r of staticRoutes()) if (r.path !== '/') page(dist, r.path, withTitle(shell, docTitle(r)));
  writeFileSync(join(dist, '404.html'), shell);

  for (const s of index.sums) {
    page(dist, `summaries/${s.slug}`, withTitle(shell, `${s.title} | ${SITE_TITLE}`));
    const assets = join(root, 'summaries', s.slug, 'assets');
    if (existsSync(assets)) cpSync(assets, join(dist, 'summaries', s.slug, 'assets'), { recursive: true });
  }
  cpSync(join(root, 'vault'), join(dist, 'vault'), { recursive: true });

  const latest = index.runs[index.runs.length - 1]?.date;
  for (const p of index.posts) {
    page(dist, `posts/${p.slug}`, stub(paperHref(p.slug, p.date === latest), { title: p.title, desc: p.desc, path: `posts/${p.slug}/` }));
  }
  const label = new Map(index.tags.map((t) => [t.tag, t.label]));
  for (const [name, tag] of [...Object.entries(index.tagAliases), ...index.tags.map((t) => [t.tag, t.tag])]) {
    page(dist, `tags/${chirpySlug(name)}`, stub(archiveTagHref(tag), { title: `Keyword: ${label.get(tag) ?? tag}` }));
  }
  for (const f of FIELDS) {
    const route = ROUTES.find((r) => r.page === f);
    if (route) page(dist, `categories/${chirpySlug(f)}`, stub(href(route.path), { title: route.title }));
  }
  page(dist, 'categories', stub(href('/'), { title: 'Home' }));
  for (let n = 2; n <= Math.ceil(index.posts.length / CHIRPY_PAGE_SIZE); n++) page(dist, `page${n}`, stub(href('/archives/'), { title: 'Archive' }));

  writeFileSync(join(dist, 'feed.xml'), feed(index));
  writeFileSync(join(dist, 'sitemap.xml'), sitemap(index));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const web = resolve(fileURLToPath(import.meta.url), '../..');
  const dist = resolve(process.argv[2] ?? join(web, 'dist'));
  const index = JSON.parse(readFileSync(join(dist, 'data', 'index.json'), 'utf8')) as SiteIndex;
  buildRoutes(dist, index);
  console.log(
    `build-routes: ${staticRoutes().length} route shells, ${index.sums.length} readers, ${index.posts.length} post stubs, ${index.tags.length} tag stubs, feed, sitemap, 404, vault -> ${dist}`,
  );
}
