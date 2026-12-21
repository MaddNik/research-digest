/** Runtime site data: `data/index.json` under the Vite base, fetched once per page load. */
import { useEffect, useState } from 'preact/hooks';
import type { SiteIndex } from './types';

let pending: Promise<SiteIndex> | null = null;

/** The shared fetch of the site index; a failed fetch is forgotten so a later call retries. */
export function loadSiteIndex(): Promise<SiteIndex> {
  if (!pending) {
    pending = fetch(`${import.meta.env.BASE_URL}data/index.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`data/index.json: HTTP ${r.status}`);
        return r.json() as Promise<SiteIndex>;
      })
      .catch((e: unknown) => {
        pending = null;
        throw e;
      });
  }
  return pending;
}

export interface SiteIndexState {
  data: SiteIndex | null;
  error: string | null;
}

/** The site index for components: null until loaded, `error` set when the fetch fails. */
export function useSiteIndex(): SiteIndexState {
  const [state, setState] = useState<SiteIndexState>({ data: null, error: null });
  useEffect(() => {
    let live = true;
    loadSiteIndex().then(
      (data) => live && setState({ data, error: null }),
      (e: unknown) => live && setState({ data: null, error: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      live = false;
    };
  }, []);
  return state;
}
