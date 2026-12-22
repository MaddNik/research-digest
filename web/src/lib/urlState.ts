/**
 * List state in the URL: one query parameter per ListQuery field that differs from the page default.
 * `pills` as `pill.<key>=<value>`, `pg` as `pg.<group>=<n>`, `shut` as a comma list of group keys.
 * Unknown or malformed parameters are ignored, invalid dates dropped; parameters this module does not
 * own (for example `paper=`) are left as they are.
 */
import { useCallback, useEffect, useState } from 'preact/hooks';
import { configFor, type ListPage, type ListQuery } from './listEngine';
import type { Field } from './tokens';
import { isRealDate } from './dates';
import { isPhone } from './phone';
import { NAV_EVENT } from '../routes';

const PRESET = /^[A-Za-z0-9_-]*$/;
const OWNED = new Set(['q', 'sort', 'group', 'pre', 'from', 'to', 'dens', 'shut']);
const RESETS_PG: (keyof ListQuery)[] = ['q', 'pills', 'pre', 'from', 'to'];
const owned = (k: string) => OWNED.has(k) || k.startsWith('pill.') || k.startsWith('pg.');

/** Calls `f` on back and forward and on in-app navigation (`navigate`, `redirect`); returns the unsubscribe. */
function onUrlChange(f: () => void): () => void {
  window.addEventListener('popstate', f);
  window.addEventListener(NAV_EVENT, f);
  return () => {
    window.removeEventListener('popstate', f);
    window.removeEventListener(NAV_EVENT, f);
  };
}

/** A real calendar date in YYYY-MM-DD, else ''. */
function validDate(v: string | null): string {
  return v && isRealDate(v) ? v : '';
}

/** Shut keys may hold commas: escape '%' and ',' inside each key. */
const encKey = (k: string) => k.replace(/%/g, '%25').replace(/,/g, '%2C');
function decKey(k: string): string | null {
  try {
    return decodeURIComponent(k);
  } catch {
    return null;
  }
}

/** The page default as a full ListQuery; phones start with compact rows on every page. */
export function defaultQuery(page: ListPage | Field): ListQuery {
  const d = configFor(page).defaults;
  return {
    q: d.q ?? '',
    pills: { ...d.pills },
    sort: d.sort ?? '',
    group: d.group ?? '',
    pre: d.pre ?? '',
    from: d.from ?? '',
    to: d.to ?? '',
    pg: { ...d.pg },
    shut: { ...d.shut },
    dens: isPhone() ? 'compact' : (d.dens ?? 'comfy'),
  };
}

/** Reads a ListQuery from a search string (with or without '?'); never throws. */
export function parseQuery(search: string, page: ListPage | Field): ListQuery {
  const cfg = configFor(page);
  const out = defaultQuery(page);
  let p: URLSearchParams;
  try {
    p = new URLSearchParams(search);
  } catch {
    return out;
  }
  const q = p.get('q');
  if (q !== null) out.q = q;
  const sort = p.get('sort');
  if (sort && cfg.sorts.some((s) => s.key === sort)) out.sort = sort;
  const group = p.get('group');
  if (group && cfg.groups.some((g) => g.key === group)) out.group = group;
  const pre = p.get('pre');
  if (pre !== null && PRESET.test(pre)) out.pre = pre;
  // A window link without a preset (from or to only) is a custom window.
  else if (pre === null && (p.has('from') || p.has('to'))) out.pre = '';
  if (p.has('from')) out.from = validDate(p.get('from'));
  if (p.has('to')) out.to = validDate(p.get('to'));
  const dens = p.get('dens');
  if (dens === 'comfy' || dens === 'compact') out.dens = dens;
  const shut = p.get('shut');
  if (shut !== null) {
    out.shut = {};
    for (const part of shut.split(',')) {
      const k = decKey(part);
      if (k) out.shut[k] = true;
    }
  }
  const pillKeys = new Set(cfg.pillDefs.map((d) => d.key));
  for (const [k, v] of p) {
    if (k.startsWith('pill.')) {
      const key = k.slice(5);
      if (pillKeys.has(key)) out.pills[key] = v;
    } else if (k.startsWith('pg.')) {
      const key = k.slice(3);
      // The key is empty for a list without groups.
      if (/^\d+$/.test(v)) {
        const n = Number(v);
        if (n > 0 && Number.isSafeInteger(n)) out.pg[key] = n;
        else delete out.pg[key];
      }
    }
  }
  return out;
}

const pillOff = (v: string | undefined) => !v || v === 'All';

/**
 * The search string for `query` on `page`, keeping the parameters of `base` this module does not own.
 * Returns '' when nothing is left, else a string starting with '?'.
 */
export function serializeQuery(query: ListQuery, page: ListPage | Field, base: string): string {
  const d = defaultQuery(page);
  const p = new URLSearchParams();
  try {
    for (const [k, v] of new URLSearchParams(base)) if (!owned(k)) p.append(k, v);
  } catch {
    /* a malformed base keeps nothing */
  }
  const scalar = ['q', 'sort', 'group', 'pre', 'from', 'to', 'dens'] as const;
  for (const k of scalar) if (query[k] !== d[k]) p.set(k, query[k]);
  for (const [k, v] of Object.entries(query.pills)) {
    const dv = d.pills[k];
    if (pillOff(v) ? !pillOff(dv) : v !== dv) p.set('pill.' + k, v);
  }
  for (const [k, n] of Object.entries(query.pg)) if (n > 0) p.set('pg.' + k, String(n));
  const shut = Object.keys(query.shut).filter((k) => query.shut[k]);
  const dshut = Object.keys(d.shut).filter((k) => d.shut[k]);
  if (shut.sort().join(',') !== dshut.sort().join(',')) p.set('shut', shut.map(encKey).join(','));
  const s = p.toString();
  return s ? '?' + s : '';
}

/** Changes the list state and the URL; `replace` writes into the current history entry. */
export type UpdateList = (patch: Partial<ListQuery>, replace?: boolean) => void;

/**
 * The list state of `page`, read from and written to `location.search`.
 * A patch touching only `q` replaces the history entry (typing); any other patch pushes one,
 * so back undoes a filter but not every keystroke. Back, forward and in-app navigation re-read the URL.
 */
export function useListState(page: ListPage | Field): [ListQuery, UpdateList] {
  const [query, setQuery] = useState<ListQuery>(() => parseQuery(location.search, page));

  useEffect(() => {
    setQuery(parseQuery(location.search, page));
    const onPop = () => setQuery(parseQuery(location.search, page));
    return onUrlChange(onPop);
  }, [page]);

  const update = useCallback(
    (patch: Partial<ListQuery>, replace = false) => {
      const next = { ...parseQuery(location.search, page), ...patch };
      // Search, pill and date changes send every group back to its first page, as the mockup does.
      if (!('pg' in patch) && RESETS_PG.some((k) => k in patch)) next.pg = {};
      const search = serializeQuery(next, page, location.search);
      const url = location.pathname + search + location.hash;
      const typing = Object.keys(patch).every((k) => k === 'q');
      if (typing || replace) history.replaceState(history.state, '', url);
      else history.pushState(history.state, '', url);
      setQuery(parseQuery(search, page));
    },
    [page],
  );

  return [query, update];
}

/**
 * A page setting kept in one query parameter outside the list state (`?fhe=`, `?view=`): absent for the
 * default, ignored when not one of `values`. The list state leaves the parameter as it is, so filter changes
 * keep it. Setting it pushes a history entry (`replace` writes into the current one); back, forward and in-app navigation re-read it.
 */
export function useParam<T extends string>(name: string, values: readonly T[], dflt: T): [T, (v: T, replace?: boolean) => void] {
  const read = useCallback((): T => {
    const v = new URLSearchParams(window.location.search).get(name);
    return values.includes(v as T) ? (v as T) : dflt;
  }, [name, values, dflt]);
  const [value, setValue] = useState<T>(read);

  useEffect(() => {
    return onUrlChange(() => setValue(read()));
  }, [read]);

  const set = useCallback(
    (v: T, replace = false) => {
      const u = new URL(window.location.href);
      if (v === dflt) u.searchParams.delete(name);
      else u.searchParams.set(name, v);
      const url = u.pathname + u.search + u.hash;
      if (replace) window.history.replaceState(window.history.state, '', url);
      else window.history.pushState(window.history.state, '', url);
      setValue(v);
    },
    [name, dflt],
  );

  return [value, set];
}
