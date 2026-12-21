import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

/**
 * Folder for test scratch files: the project's tmp/ when the repository sits in the project layout (a CONTEXT.md
 * three levels above web/), else a folder under the OS temp dir (a CI checkout has no project around it).
 */
export function tmpRoot(project: string = resolve(__dirname, '../../../..')): string {
  return existsSync(join(project, 'CONTEXT.md')) ? join(project, 'tmp') : join(tmpdir(), 'research-digest-tests');
}
