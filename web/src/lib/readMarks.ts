/** Papers opened in this browser and the newest run seen, in localStorage key `rt_read`. */
import { useEffect, useState } from 'preact/hooks';
import { isObject, localStore, parseObject } from './store';
import type { Post } from './types';

export interface ReadMarks {
  /** Post url to true. */
  papers: Record<string, true>;
  /** Date of the newest run on the last visit; '' before the first. */
  run: string;
}

function parse(raw: string | null): ReadMarks {
  const o = parseObject(raw);
  return { papers: isObject(o.papers) ? (o.papers as ReadMarks['papers']) : {}, run: typeof o.run === 'string' ? o.run : '' };
}

export const readMarks = localStore('rt_read', parse);

/** Marks papers as read. */
export function markRead(ids: string[]): void {
  const marks = readMarks.read();
  const added = ids.filter((id) => !marks.papers[id]);
  if (added.length) readMarks.write({ ...marks, papers: { ...marks.papers, ...Object.fromEntries(added.map((id) => [id, true as const])) } });
}

/** Papers added since the last visit (null on the first one); notes `latest`, the newest run, as seen. */
export function useNewSinceLastVisit(posts: Post[], latest: string): number | null {
  const [since] = useState(() => readMarks.read().run);
  useEffect(() => {
    const marks = readMarks.read();
    if (latest > marks.run) readMarks.write({ ...marks, run: latest });
  }, [latest]);
  return since ? posts.filter((p) => p.date > since).length : null;
}
