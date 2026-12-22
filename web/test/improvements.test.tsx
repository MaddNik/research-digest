/** Read marks, picks, missed runs, deadlines, the phone layout, tag merging and the transfer link. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deadlinesIn } from '../scripts/data/conferences';
import { readPosts, readTagAliases } from '../scripts/data/posts';
import { missedRun, nextRunDate, runNote } from '../src/components/RunSummary';
import { readLists, toggleList } from '../src/lib/bookmarks';
import { loadSiteIndex } from '../src/lib/data';
import { nextDeadline } from '../src/lib/entries';
import { markRead, readMarks } from '../src/lib/readMarks';
import { receiveTransfer, transferLink } from '../src/lib/transfer';
import { countLine, CUTOFF, index, installSiteHooks, open, rows, rowTitles, TODAY } from './siteHarness';

installSiteHooks();
beforeEach(() => readMarks.reset());

const week = index.posts.filter((p) => p.date === CUTOFF);
const row = (title: string) => rows().find((r) => r.querySelector('.rt-title')!.textContent === title)!;

describe('runs', () => {
  it('the next run is the first Friday from today without a run', () => {
    expect(nextRunDate('2026-12-18', '2026-12-22')).toBe('2026-12-25');
    expect(nextRunDate('2026-12-18', '2026-12-25')).toBe('2026-12-25');
    expect(nextRunDate('2026-12-25', '2026-12-25')).toBe('2027-01-01');
    // A Saturday retry does not move the next run off Friday.
    expect(nextRunDate('2026-12-26', '2026-12-26')).toBe('2027-01-01');
  });

  it('a Friday without a run is missed from the next day on, and a later run settles it', () => {
    expect(missedRun('2026-12-11', '2026-12-18')).toBe('');
    expect(missedRun('2026-12-11', '2026-12-19')).toBe('2026-12-18');
    expect(missedRun('2026-12-19', '2026-12-21')).toBe('');
    expect(runNote('2026-12-11', '2026-12-21', null)).toBe('The run of 18 Dec is missing.');
    expect(runNote('2026-12-11', '2026-12-21', 35)).toBe('35 new since your last visit. The run of 18 Dec is missing.');
    expect(runNote('2026-12-18', '2026-12-21', null)).toBe('');
  });
});

describe('read marks', () => {
  it('opening a paper marks its row as read, and Unread leaves it out', async () => {
    await open('/');
    const title = rowTitles()[0]!;
    fireEvent.click(row(title).querySelector('.rt-title')!);
    await waitFor(() => expect(row(title).textContent).toContain('/ READ'));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.click(screen.getByRole('button', { name: /^Unread/ }));
    expect(countLine()).toBe(`${week.length - 1} OF ${week.length} PAPERS`);
    expect(rowTitles()).not.toContain(title);
  });

  it('counts papers since the last visit, and says nothing on the first', async () => {
    await open('/');
    expect(screen.queryByText(/since your last visit/)).toBeNull();
    expect(readMarks.read().run).toBe(CUTOFF);
    cleanup();
    readMarks.write({ papers: {}, run: '2026-12-04' });
    await open('/');
    expect(screen.getByText(new RegExp(`^${week.length} new since your last visit\\.`))).toBeTruthy();
  });
});

describe('start here', () => {
  it('lists the picks of the run with their reason; without picks there is no section', async () => {
    await open('/');
    expect(screen.queryByRole('region', { name: 'Start here' })).toBeNull();
    cleanup();
    // The site fetches its index once per module, so the pick goes on the loaded copy.
    const paper = (await loadSiteIndex()).posts.find((p) => p.slug === week[3].slug)!;
    paper.pick = 'Read this because of X.';
    await open('/');
    delete paper.pick;
    const section = screen.getByRole('region', { name: 'Start here' });
    expect(within(section).getByText(paper.title)).toBeTruthy();
    expect(within(section).getByText('Read this because of X.')).toBeTruthy();
    expect(within(section).getByText('1 pick from this run')).toBeTruthy();
  });
});

describe('conference deadlines', () => {
  it('reads every date of the text, not the one a deadline was extended from', () => {
    expect(deadlinesIn('Abstracts January 10, 2027; full papers January 17, 2027')).toEqual(['2027-01-10', '2027-01-17']);
    expect(deadlinesIn('December 28, 2026 (extended from December 11, 2026)')).toEqual(['2026-12-28']);
    expect(deadlinesIn('to be announced')).toEqual([]);
  });

  it('the header leads with the next deadlines, Open keeps events with one, and Deadline sorts by it', async () => {
    const due = index.confs.flatMap((c) => nextDeadline(c, TODAY) ?? []).sort();
    expect(due.length).toBeGreaterThan(5);
    await open('/conferences/?group=none&sort=due');
    expect(screen.getByText('NEXT DEADLINES')).toBeTruthy();
    expect(document.querySelector('.rt-side-sub')!.textContent).toBe('paper deadline 28 Dec 2026');
    expect(rowTitles()[0]).toMatch(/^OPIC 2027/);
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Open ?${due.length}$`) }));
    expect(countLine()).toBe(`${due.length} OF ${index.confs.length} EVENTS`);
  });
});

describe('phone layout', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
  });
  afterEach(() => {
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('filters open from a button and close again', async () => {
    await open('/conferences/');
    expect(screen.queryByRole('group', { name: 'DOMAIN' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByRole('group', { name: 'DOMAIN' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'When' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.queryByRole('group', { name: 'DOMAIN' })).toBeNull();
  });

  it('the bar has six entries; Topics opens the five fields, closes on a choice and stays marked', async () => {
    await open('/');
    const nav = screen.getByRole('navigation', { name: 'Pages' });
    expect([...nav.querySelectorAll('.rt-short')].map((x) => x.textContent)).toEqual(['Home', 'Topics', 'Events', 'Saved', 'Search', 'More']);
    fireEvent.click(within(nav).getByRole('button', { name: 'Topics' }));
    const menu = within(nav).getByRole('group', { name: 'Topics' });
    expect(within(menu).getAllByRole('link')).toHaveLength(5);
    await act(async () => void fireEvent.click(within(menu).getByRole('link', { name: 'Photonics' })));
    expect(window.location.pathname).toBe('/research-digest/photonics/');
    expect(within(nav).queryByRole('group')).toBeNull();
    expect(within(nav).getByRole('button', { name: 'Topics' }).getAttribute('aria-current')).toBe('true');
  });

  it('More holds the other pages; Escape and a press outside close it', async () => {
    await open('/');
    const nav = screen.getByRole('navigation', { name: 'Pages' });
    const more = within(nav).getByRole('button', { name: 'More' });
    fireEvent.click(more);
    expect(within(within(nav).getByRole('group', { name: 'More' })).getAllByRole('link').map((a) => a.getAttribute('aria-label'))).toEqual([
      'Analytics', 'Deep summaries', 'Open source tools', 'Tags', 'Archive', 'About', 'Vault',
    ]);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(within(nav).queryByRole('group')).toBeNull();
    fireEvent.click(more);
    fireEvent.pointerDown(document.querySelector('main')!);
    expect(within(nav).queryByRole('group')).toBeNull();
  });

  it('Home starts with compact rows and has the conferences after the papers', async () => {
    await open('/');
    expect(screen.getByRole('button', { name: /compact/i }).getAttribute('aria-pressed')).toBe('true');
    expect(rows()).toHaveLength(15);
    const label = screen.getByText('NEXT CONFERENCES');
    expect(rows()[0].compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('tag merging', () => {
  let root = '';
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'tags-'));
    mkdirSync(join(root, '_posts'));
    mkdirSync(join(root, '_data'));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('a variant becomes the merged tag, once per paper', () => {
    writeFileSync(join(root, '_data', 'tag_aliases.yml'), 'kyber: ml-kem\n');
    writeFileSync(join(root, '_posts', '2026-01-01-a.md'), '---\ntitle: T\ncategories: [PQC]\ntags: [kyber, ml-kem, ntt]\nlink: https://e.org/a\nbyline: A\ndescription: D\npick: Why\n---\n\nB\n');
    expect(readPosts(root)[0]).toMatchObject({ tags: ['ml-kem', 'ntt'], pick: 'Why' });
  });

  it('refuses a merged tag that is itself a variant', () => {
    writeFileSync(join(root, '_data', 'tag_aliases.yml'), 'a: b\nb: c\n');
    expect(() => readTagAliases(root)).toThrow(/"b" is both/);
  });
});

describe('transfer link', () => {
  it('carries lists and read marks to an empty browser, and adds nothing the second time', async () => {
    const [a, b, c] = week;
    const item = (p: typeof a) => ({ id: p.url, title: p.title, url: p.url, cat: p.field, kind: 'Paper', tags: p.tags });
    toggleList('saved', item(a));
    toggleList('toread', item(b));
    markRead([c.url]);
    const link = new URL(transferLink('https://x.example'));
    expect(link.pathname + link.search).toBe('/research-digest/my-research/');

    localStorage.clear();
    await open('/my-research/' + link.hash);
    expect(screen.getByText('From the link: 2 saved items and 1 read marks added.')).toBeTruthy();
    expect(window.location.hash).toBe('');
    expect(Object.keys(readLists().saved)).toEqual([a.url]);
    expect(Object.keys(readLists().toread)).toEqual([b.url]);
    expect(readMarks.read().papers).toEqual({ [c.url]: true });
    expect(receiveTransfer(link.hash, index)).toEqual({ items: 0, read: 0 });
  });

  it('ignores other hashes and ids the site does not have', () => {
    expect(receiveTransfer('#section', index)).toBeNull();
    expect(receiveTransfer('#lists=zzz.<b>_nope', index)).toEqual({ items: 0, read: 0 });
  });
});
