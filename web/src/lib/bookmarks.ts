/**
 * Personal lists (to read, saved) in localStorage key `rt_lists`, shared with the old Chirpy site
 * (`_includes/bookmarks-js.html`): same key, same shape, whole object written back, tags as string arrays.
 * Unknown top-level keys and unknown item fields are kept.
 */
import { isObject, localStore, parseObject } from './store';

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

function parse(raw: string | null): RtLists {
  const o = parseObject(raw);
  for (const l of LISTS) if (!isObject(o[l])) o[l] = {};
  return o as RtLists;
}

const store = localStore(RT_KEY, parse);

export const readLists = store.read;

/** Test hook: forget the in-memory fallback. */
export const _resetListsMemory = store.reset;

const otherList = (list: ListName): ListName => (list === 'saved' ? 'toread' : 'saved');

function put(lists: RtLists, list: ListName, { id, title, url, cat, kind, tags }: RtToggle): void {
  delete lists[otherList(list)][id];
  lists[list][id] = { title, url, cat: cat || 'Other', kind: kind || '', tags: [...(tags || [])] };
}

/** Adds the item to `list` (moving it out of the other list) or removes it when present, as the old site does. */
export function toggleList(list: ListName, item: RtToggle): RtLists {
  const lists = store.read();
  if (lists[list][item.id]) delete lists[list][item.id];
  else put(lists, list, item);
  store.write(lists);
  return lists;
}

/** Adds the items that are in neither list yet; returns how many were added. */
export function addToLists(items: { list: ListName; item: RtToggle }[]): number {
  const lists = store.read();
  const added = items.filter(({ item }) => !lists.saved[item.id] && !lists.toread[item.id]);
  for (const { list, item } of added) put(lists, list, item);
  if (added.length) store.write(lists);
  return added.length;
}

/** The lists, kept current across components and tabs, and the toggle. */
export function useLists(): [RtLists, typeof toggleList] {
  return [store.use(), toggleList];
}
