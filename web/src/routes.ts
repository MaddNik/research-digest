/**
 * Page routes, rail entries and a small path router (no router library).
 * Paths are relative to the site base (src/lib/base.ts). Internal links use pushState and keep the
 * query string only when the target is the current path; Vault is a static page outside the router.
 */
import { useEffect, useState } from 'preact/hooks';
import type { IconName } from './components/Icon';
import { BASE } from './lib/base';
import { FIELD_LABEL, PAGE_ACCENT, type PageKey } from './lib/tokens';

/** Site base (src/lib/base.ts), also Vite's `base`; vitest runs with BASE_URL '/', so the router uses this constant. */
export { BASE };
export const SITE_TITLE = 'Research tracker';
/** Site owner as the old site published it (`social.name` in the Chirpy _config.yml); the feed author. */
export const SITE_OWNER = 'Nikshipth Maddugaru';

export interface Route {
  path: string;
  page: PageKey;
  title: string;
}

export const ROUTES: Route[] = [
  { path: '/', page: 'home', title: 'Home' },
  { path: '/analytics/', page: 'stats', title: 'Analytics' },
  { path: '/photonics/', page: 'Photonics', title: FIELD_LABEL.Photonics },
  { path: '/pqc/', page: 'PQC', title: FIELD_LABEL.PQC },
  { path: '/fhe/', page: 'FHE', title: FIELD_LABEL.FHE },
  { path: '/cryptography/', page: 'Cryptography', title: FIELD_LABEL.Cryptography },
  { path: '/hardware-security/', page: 'Hardware Security', title: FIELD_LABEL['Hardware Security'] },
  { path: '/conferences/', page: 'conf', title: 'Conferences' },
  { path: '/summaries/', page: 'sum', title: 'Deep summaries' },
  { path: '/summaries/:slug/', page: 'reader', title: 'Deep summaries' },
  { path: '/resources/', page: 'tools', title: 'Open source tools' },
  { path: '/tags/', page: 'tags', title: 'Tags' },
  { path: '/archives/', page: 'archive', title: 'Archive' },
  { path: '/my-research/', page: 'saved', title: 'My research' },
  { path: '/search/', page: 'search', title: 'Search' },
  { path: '/about/', page: 'about', title: 'About' },
];

/** Full href of a route path (without parameters) under the base. */
export const href = (path: string) => BASE.replace(/\/$/, '') + path;

/** The conference list scrolled to an event; `search` is the page's own query, kept so its view and sort stay. */
export function eventHref(id: string, search = ''): string {
  const p = new URLSearchParams(search);
  p.set('show', id);
  return href('/conferences/') + '?' + p;
}

/** Archive filtered to one keyword over all dates, so older keywords show their papers. */
export const archiveTagHref = (tag: string) => href('/archives/') + '?pill.tag=' + encodeURIComponent(tag) + '&pre=all';

/**
 * Where a paper opens: Home with its panel when it is in the latest run, else the archive over all dates
 * (so the paper is in the list behind the panel).
 */
export const paperHref = (slug: string, inLatestRun: boolean) =>
  (inLatestRun ? href('/') + '?paper=' : href('/archives/') + '?pre=all&paper=') + encodeURIComponent(slug);

/**
 * Old Chirpy URL that has no stub (GitHub Pages served 404.html), else null:
 * `/posts/<slug>/` opens Home with `?paper=<slug>`, where the panel says the paper is not found;
 * `/tags/<tag>/` (a tag no post carries any more) searches the archive over all dates for its words.
 */
export function legacyTarget(pathname: string): string | null {
  const m = pathname.startsWith(BASE) ? /^(posts|tags)\/([^/]+)\/?$/.exec(pathname.slice(BASE.length)) : null;
  if (!m) return null;
  let name: string;
  try {
    name = decodeURIComponent(m[2]);
  } catch {
    return null;
  }
  return m[1] === 'posts'
    ? href('/') + '?paper=' + encodeURIComponent(name)
    : href('/archives/') + '?pre=all&q=' + encodeURIComponent(name.replace(/-/g, ' '));
}

/** `<title>`: "<page label> | Research tracker"; Home is the site title alone. */
export const docTitle = (route: Route | null) =>
  !route ? `Page not found | ${SITE_TITLE}` : route.page === 'home' ? SITE_TITLE : `${route.title} | ${SITE_TITLE}`;

export interface Match {
  route: Route;
  params: Record<string, string>;
}

/** The route for a full pathname, or null for paths outside the base or unknown. */
export function matchRoute(pathname: string): Match | null {
  if (!pathname.startsWith(BASE)) return null;
  let rest = '/' + pathname.slice(BASE.length);
  if (!rest.endsWith('/')) rest += '/';
  const parts = rest.split('/').filter(Boolean);
  for (const route of ROUTES) {
    const want = route.path.split('/').filter(Boolean);
    if (want.length !== parts.length) continue;
    const params: Record<string, string> = {};
    const ok = want.every((w, i) => {
      if (w.startsWith(':')) {
        try {
          params[w.slice(1)] = decodeURIComponent(parts[i]);
        } catch {
          return false;
        }
        return true;
      }
      return w === parts[i];
    });
    if (ok) return { route, params };
  }
  return null;
}

export interface NavItem {
  key: PageKey;
  short: string;
  label: string;
  color: string;
  icon: IconName;
  /** Full href; `external` items are full page loads, not router links. */
  href: string;
  external?: boolean;
  /** Where phones show it: in the bottom bar, or in its Topics or More menu. */
  phone: 'bar' | 'topics' | 'more';
}
export type NavEntry = { head: string } | NavItem;

const item = (key: PageKey, short: string, label: string, icon: IconName, path: string, phone: NavItem['phone'] = 'more'): NavItem => ({
  key, short, label, icon, phone, color: PAGE_ACCENT[key], href: href(path),
});

/** Rail entries, in the mockup's NAV order. */
export const NAV: NavEntry[] = [
  { head: 'TOPICS' },
  item('home', 'Home', 'Home', 'home', '/', 'bar'),
  item('Photonics', 'Photon', FIELD_LABEL.Photonics, 'waves', '/photonics/', 'topics'),
  item('PQC', 'PQC', FIELD_LABEL.PQC, 'shield_lock', '/pqc/', 'topics'),
  item('FHE', 'FHE', FIELD_LABEL.FHE, 'enhanced_encryption', '/fhe/', 'topics'),
  item('Cryptography', 'Crypto', FIELD_LABEL.Cryptography, 'key', '/cryptography/', 'topics'),
  item('Hardware Security', 'HW Sec', FIELD_LABEL['Hardware Security'], 'memory', '/hardware-security/', 'topics'),
  { head: 'BROWSE' },
  item('stats', 'Charts', 'Analytics', 'monitoring', '/analytics/'),
  item('conf', 'Events', 'Conferences', 'event', '/conferences/', 'bar'),
  item('sum', 'Deep', 'Deep summaries', 'description', '/summaries/'),
  item('tools', 'Tools', 'Open source tools', 'build', '/resources/'),
  item('tags', 'Tags', 'Tags', 'sell', '/tags/'),
  item('archive', 'Archive', 'Archive', 'inventory_2', '/archives/'),
  { head: 'YOU' },
  item('saved', 'Saved', 'My research', 'bookmarks', '/my-research/', 'bar'),
  item('search', 'Search', 'Search', 'search', '/search/', 'bar'),
  item('about', 'About', 'About', 'info', '/about/'),
  { ...item('vault', 'Vault', 'Vault', 'lock', '/vault/'), external: true },
];

/** Fired on window by `navigate()` and `redirect()` after they change the URL; URL-backed hooks re-read on it. */
export const NAV_EVENT = 'rt:navigate';

/**
 * Pushes a path; keeps the current query string when the target is the current path. A new path without a
 * hash starts at the top of the page (a hash target scrolls itself; back and forward keep the browser's restore).
 */
export function navigate(to: string) {
  const url = new URL(to, window.location.href);
  const same = url.pathname === window.location.pathname;
  const target = url.pathname + (url.search || (same ? window.location.search : '')) + url.hash;
  if (target !== window.location.pathname + window.location.search + window.location.hash) {
    window.history.pushState(null, '', target);
  }
  if (!same && !url.hash) window.scrollTo(0, 0);
  window.dispatchEvent(new Event(NAV_EVENT));
}

/** Replaces the current URL (no new history entry) and lets the router re-read it. */
export function redirect(to: string) {
  window.history.replaceState(null, '', to);
  window.dispatchEvent(new Event(NAV_EVENT));
}

/** Click handler for internal links: plain left clicks go through the router. */
export function onLinkClick(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.currentTarget as HTMLAnchorElement;
  e.preventDefault();
  navigate(a.getAttribute('href') ?? '/');
}

export interface Location {
  pathname: string;
  search: string;
}

/** Current location; re-renders on pushState through `navigate` and on back and forward. */
export function useLocation(): Location {
  const read = () => ({ pathname: window.location.pathname, search: window.location.search });
  const [loc, setLoc] = useState<Location>(read);
  useEffect(() => {
    const update = () => setLoc(read());
    window.addEventListener('popstate', update);
    window.addEventListener(NAV_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(NAV_EVENT, update);
    };
  }, []);
  return loc;
}
