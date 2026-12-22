import { href } from '../routes';
import { defaultQuery, serializeQuery } from './urlState';

/** Archive URL with the given list state over the archive defaults. */
export function archiveHref(patch: { pre?: string; from?: string; to?: string; pills?: Record<string, string> }): string {
  const d = defaultQuery('archive');
  return href('/archives/') + serializeQuery({ ...d, ...patch, pills: { ...d.pills, ...patch.pills } }, 'archive', '');
}
