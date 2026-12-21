// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildData } from '../scripts/build-data';
import { readTfhe, readTools } from '../scripts/data/resources';
import type { SiteIndex } from '../src/lib/types';

const ROOT = resolve(__dirname, '../..');
const TMP = resolve(__dirname, '../../../../tmp');

describe('real repo tools and TFHE resources', () => {
  it('reads tools: non-empty, every item named, with the mockup fields', () => {
    const tools = readTools(ROOT);
    expect(tools.length).toBeGreaterThan(0);
    for (const t of tools) {
      expect(t.name).not.toBe('');
      expect(Object.keys(t).sort()).toEqual(['category', 'kind', 'license', 'name', 'org', 'repo', 'summary', 'url', 'year']);
      expect(t.year).toBeGreaterThan(1900);
    }
  });

  it('reads TFHE resources: non-empty, every item named, tags a list', () => {
    const tfhe = readTfhe(ROOT);
    expect(tfhe.length).toBeGreaterThan(0);
    for (const r of tfhe) {
      expect(r.name).not.toBe('');
      expect(Array.isArray(r.tags)).toBe(true);
    }
  });
});

describe('fixture repo', () => {
  let dir: string;
  beforeAll(() => {
    mkdirSync(TMP, { recursive: true });
    dir = mkdtempSync(join(TMP, 'data-resources-'));
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('missing files read as empty lists', () => {
    expect(readTools(dir)).toEqual([]);
    expect(readTfhe(dir)).toEqual([]);
  });

  it('buildData writes tools and tfhe into index.json; missing fields become empty, url only when given', () => {
    const root = mkdtempSync(join(dir, 'repo-'));
    mkdirSync(join(root, '_posts'));
    mkdirSync(join(root, '_data'));
    writeFileSync(join(root, '_data', 'resources.yml'), '- name: "T"\n  year: 2020\n  url: "https://t.example"\n');
    writeFileSync(join(root, '_data', 'tfhe_resources.yml'), '- name: "R"\n  kind: Paper\n  year: 2016\n  tags: [tfhe]\n  about: "A"\n');
    buildData(root, join(root, 'out'));
    const index: SiteIndex = JSON.parse(readFileSync(join(root, 'out', 'data', 'index.json'), 'utf8'));
    expect(index.tools).toEqual([{ name: 'T', kind: '', org: '', year: 2020, category: '', license: '', summary: '', url: 'https://t.example', repo: '' }]);
    expect(index.tfhe).toEqual([{ name: 'R', kind: 'Paper', year: 2016, tags: ['tfhe'], about: 'A' }]);
  });

  it('stops naming the file and tool on a url or repo that is not http(s); empty is allowed', () => {
    const root = mkdtempSync(join(dir, 'repo-'));
    mkdirSync(join(root, '_data'));
    const file = join(root, '_data', 'resources.yml');
    writeFileSync(file, '- name: "Good"\n  url: ""\n  repo: "http://g.example"\n');
    expect(readTools(root)[0]).toMatchObject({ url: '', repo: 'http://g.example' });
    writeFileSync(file, '- name: "Bad"\n  url: "javascript:alert(1)"\n');
    expect(() => readTools(root)).toThrow(/resources\.yml.*Bad.*url.*http/);
    writeFileSync(file, '- name: "Repo"\n  url: "https://r.example"\n  repo: "github.com/x/y"\n');
    expect(() => readTools(root)).toThrow(/resources\.yml.*Repo.*repo.*http/);
  });
});
