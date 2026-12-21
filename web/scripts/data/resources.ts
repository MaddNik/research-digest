import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import type { TfheResource, Tool } from '../../src/lib/types';
import { checkLink } from './links';

type Row = Record<string, unknown>;

/** Rows of `<root>/_data/<name>`, in file order; [] when the file is absent or empty. */
function rows(root: string, name: string): Row[] {
  const file = join(root, '_data', name);
  if (!existsSync(file)) return [];
  const data = parseYaml(readFileSync(file, 'utf8'));
  if (data == null) return [];
  if (!Array.isArray(data)) throw new Error(`${file}: expected a list`);
  return data as Row[];
}

const str = (v: unknown) => (v == null ? '' : String(v));
const strs = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);

/** Tools from `_data/resources.yml`, with the fields the mockup kept (scratchpad/build_data.py). */
export function readTools(root: string): Tool[] {
  const file = join(root, '_data', 'resources.yml');
  return rows(root, 'resources.yml').map((r) => {
    const where = `${file}: tool ${JSON.stringify(str(r.name))}`;
    return {
      name: str(r.name),
      kind: str(r.kind),
      org: str(r.org),
      year: Number(r.year) || 0,
      category: str(r.category),
      license: str(r.license),
      summary: str(r.summary),
      url: checkLink(str(r.url), where, 'url', true),
      repo: checkLink(str(r.repo), where, 'repo', true),
    };
  });
}

/** Curated TFHE resources from `_data/tfhe_resources.yml` (name, kind, year, tags, url, about). */
export function readTfhe(root: string): TfheResource[] {
  return rows(root, 'tfhe_resources.yml').map((r) => {
    const res: TfheResource = { name: str(r.name), kind: str(r.kind), year: Number(r.year) || 0, tags: strs(r.tags), about: str(r.about) };
    if (r.url) res.url = str(r.url);
    return res;
  });
}
