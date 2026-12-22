/**
 * The link that copies bookmarks, the reading list and read marks to another device. Everything sits in the
 * `#` part, which browsers never send to a server, as short hashes of the ids; the other device finds the
 * items in its own site data, so a link can only add things the site already has.
 */
import { rtItem } from '../components/EntryRow';
import { href } from '../routes';
import { addToLists, readLists, type ListName } from './bookmarks';
import { paperEntry, sumEntry, toolEntry, type Entry } from './entries';
import { markRead, readMarks } from './readMarks';
import type { SiteIndex } from './types';

const PREFIX = '#lists=';
const LISTS: ListName[] = ['saved', 'toread'];

/** FNV-1a, 32 bits, base 36. */
export function shortHash(id: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

const join = (ids: string[]) => ids.map(shortHash).join('.');

/** Address of My research with this browser's lists and read marks. */
export function transferLink(origin: string): string {
  const lists = readLists();
  const parts = [...LISTS.map((l) => Object.keys(lists[l])), Object.keys(readMarks.read().papers)];
  return origin + href('/my-research/') + PREFIX + parts.map(join).join('_');
}

/** Merges a link's `#` part into this browser; returns what was added, or null when `hash` is no such link. */
export function receiveTransfer(hash: string, data: SiteIndex): { items: number; read: number } | null {
  if (!hash.startsWith(PREFIX)) return null;
  const [saved, toread, read] = hash.slice(PREFIX.length).split('_').map((part) => new Set(part.split('.')));
  const entries: Entry[] = [...data.posts.map(paperEntry), ...data.sums.map(sumEntry), ...data.tools.map(toolEntry)];
  const inPart = (part: Set<string> | undefined) => entries.filter((e) => part?.has(shortHash(e.id)));

  const before = Object.keys(readMarks.read().papers).length;
  markRead(inPart(read).map((e) => e.id));
  const items = addToLists([
    ...inPart(saved).map((e) => ({ list: 'saved' as const, item: rtItem(e) })),
    ...inPart(toread).map((e) => ({ list: 'toread' as const, item: rtItem(e) })),
  ]);
  return { items, read: Object.keys(readMarks.read().papers).length - before };
}
