/**
 * Personal lists (to read, saved) in localStorage key `rt_lists`, shared with the old Chirpy site
 * (`_includes/bookmarks-js.html`): same key, same shape, whole object written back, tags as string arrays.
 * Unknown top-level keys and unknown item fields are kept. A store that cannot be read reads as empty;
 * a store that cannot be written keeps the change in memory for the session. Nothing here throws.
 */
import { useEffect, useState } from 'preact/hooks';

export const RT_KEY = 'rt_lists';
export type ListName = 'toread' | 'saved';
const LISTS: ListName[] = ['toread', 'saved'];

export interface RtItem {
  title: string;
  url: string;
  cat: string;
  kind: string;
  tags: string[];
  [extra: string]: unknown;
}

export interface RtLists {
  toread: Record<string, RtItem>;
  saved: Record<string, RtItem>;
  [extra: string]: unknown;
}

export interface RtToggle {
  id: string;
  title: string;
  url: string;
  cat: string;
  kind: string;
  tags: string[];
}

/** Last state a failed write left behind; read in place of the store until a write succeeds or another tab writes. */
let memory: RtLists | null = null;
const listeners = new Set<(l: RtLists) => void>();

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const empty = (): RtLists => ({ toread: {}, saved: {} });
const clone = (l: RtLists): RtLists => JSON.parse(JSON.stringify(l));

function parse(raw: string | null): RtLists {
  try {
    const o: unknown = JSON.parse(raw || '{}');
    if (!isObj(o)) return empty();
    for (const l of LISTS) if (!isObj(o[l])) o[l] = {};
    return o as RtLists;
  } catch {
    return empty();
  }
}

export function readLists(): RtLists {
  if (memory) return clone(memory);
  try {
    return parse(globalThis.localStorage.getItem(RT_KEY));
  } catch {
    return empty();
  }
}

function write(l: RtLists): void {
  try {
    globalThis.localStorage.setItem(RT_KEY, JSON.stringify(l));
    memory = null;
  } catch {
    memory = clone(l);
  }
  for (const fn of listeners) fn(clone(l));
}

/** Adds the item to `list` (moving it out of the other list) or removes it when present, as the old site does. */
export function toggleList(list: ListName, item: RtToggle): RtLists {
  const store = readLists();
  const { id } = item;
  if (store[list][id]) {
    delete store[list][id];
  } else {
    delete store[list === 'saved' ? 'toread' : 'saved'][id];
    store[list][id] = { title: item.title, url: item.url, cat: item.cat || 'Other', kind: item.kind || '', tags: [...(item.tags || [])] };
  }
  write(store);
  return store;
}

/** Test hook: forget the in-memory fallback. */
export function _resetListsMemory(): void {
  memory = null;
}

/** The lists, kept current across components in this tab and across tabs via the `storage` event. */
export function useLists(): [RtLists, (list: ListName, item: RtToggle) => RtLists] {
  const [lists, setLists] = useState<RtLists>(readLists);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== RT_KEY) return;
      memory = null;
      setLists(readLists());
    };
    listeners.add(setLists);
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(setLists);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  return [lists, toggleList];
}
