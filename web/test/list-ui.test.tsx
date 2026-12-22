import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { facetRows } from '../src/components/Facets';
import { ListSection } from '../src/components/ListSection';
import { _resetBodyCache, PaperPanel, usePaperParam } from '../src/components/PaperPanel';
import { PAGE_CONFIG, pageItems } from '../src/lib/listEngine';
import { _resetListsMemory, RT_KEY } from '../src/lib/bookmarks';
import { arxivId, eprintId, findSummary, sourceFact, summaryRequestUrl } from '../src/lib/paperLinks';
import { todayIso } from '../src/lib/dates';
import type { Post, Run, SiteIndex, Summary } from '../src/lib/types';
import type { Field } from '../src/lib/tokens';
import { stubScrollTo } from './scrollStub';

stubScrollTo();

const TODAY = '2026-12-21';
const LATEST = '2026-12-11';

const post = (slug: string, field: Field, date = LATEST, extra: Partial<Post> = {}): Post => ({
  slug,
  url: `/research-digest/posts/${slug}/`,
  title: `Paper ${slug}`,
  date,
  field,
  tags: ['lattice-crypto'],
  link: `https://eprint.iacr.org/2026/${slug.length}00`,
  byline: `Author ${slug}`,
  desc: `Description of ${slug}.`,
  ...extra,
});

const posts: Post[] = [
  post('target-paper', 'PQC', LATEST, { title: 'Lattice target paper', link: 'https://arxiv.org/abs/2612.14665', tags: ['ml-kem', 'side-channel'] }),
  post('pqc-b', 'PQC'),
  post('pqc-c', 'PQC'),
  post('pqc-d', 'PQC'),
  post('pqc-e', 'PQC'),
  post('pqc-f', 'PQC'),
  post('pqc-g', 'PQC'),
  post('fhe-a', 'FHE', LATEST, { title: 'Bootstrapping on FPGA', link: 'https://eprint.iacr.org/2026/2195' }),
  post('fhe-b', 'FHE', LATEST, { title: 'Unmatched FHE paper', link: 'https://eprint.iacr.org/2026/9999' }),
  post('photon-a', 'Photonics', LATEST, { link: 'https://www.nature.com/articles/x1' }),
  post('old-a', 'Photonics', '2026-12-04'),
];

const runs: Run[] = [
  { date: '2026-12-04', counts: { Photonics: 1, PQC: 0, FHE: 0, Cryptography: 0, 'Hardware Security': 0 } },
  { date: LATEST, counts: { Photonics: 1, PQC: 7, FHE: 2, Cryptography: 0, 'Hardware Security': 0 } },
];

const sum = (slug: string, sourceUrl: string): Summary => ({
  slug,
  title: `Summary ${slug}`,
  date: '2026-12-15',
  group: 'PQC',
  tags: ['ml-kem'],
  sourceUrl,
  desc: '',
  publisher: 'arXiv',
  url: `/research-digest/summaries/${slug}/`,
});

const sums: Summary[] = [
  sum('empty-src', ''),
  sum('target-sum', 'https://arxiv.org/pdf/2612.14665v2'),
  sum('fhe-sum', 'https://eprint.iacr.org/2026/2195'),
  sum('repo-sum', 'https://github.com/zama-ai/concrete'),
];

const index: SiteIndex = { posts, runs, tags: [], tagAliases: {}, confs: [], sums, tools: [], tfhe: [], builtAt: '2026-12-21T00:00:00Z' };

const SENT1 = 'The authors build a lattice scheme that resists side channels in hardware and software alike. ';
const LONG = Array.from({ length: 8 }, (_, i) => `Sentence ${i + 1}. ${SENT1}`).join('');
const bodies: Record<string, Record<string, string>> = {
  [LATEST]: { 'target-paper': `<p>${LONG.slice(0, 400)}</p>\n<p>${LONG.slice(400)}</p>\n`, 'fhe-a': '<p>Short body.</p>\n' },
};

const fetchMock = vi.fn(async (url: string) => {
  const u = String(url);
  if (u.endsWith('data/index.json')) return new Response(JSON.stringify(index));
  const m = u.match(/data\/bodies\/(\d{4}-\d{2}-\d{2})\.json$/);
  if (m && bodies[m[1]]) return new Response(JSON.stringify(bodies[m[1]]));
  return new Response('not found', { status: 404 });
});

beforeAll(() => {
  vi.stubGlobal('fetch', fetchMock);
});

beforeEach(() => {
  window.history.replaceState(null, '', '/research-digest/');
  localStorage.clear();
  _resetListsMemory();
  _resetBodyCache();
});

afterEach(() => cleanup());

const homeItems = () => pageItems('home', index, TODAY);

function renderHome(withApp = false) {
  const list = <ListSection page="home" items={homeItems()} config={PAGE_CONFIG.home} title="Papers in this run" unit="papers" today={TODAY} runs={runs} accent="#FF8A00" />;
  return render(withApp ? <><App />{list}</> : list);
}

const rowTitles = () => [...document.querySelectorAll('article.rt-row')].map((a) => a.querySelector('.rt-title')!.textContent);
const pill = (label: string) => screen.getAllByRole('button').find((b) => b.querySelector('.rt-facet-label')?.textContent === label)!;

describe('ListSection', () => {
  it('shows the title, the count and every filter with its count', () => {
    renderHome();
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Papers in this run');
    expect(screen.getByText('10 OF 10 PAPERS')).toBeTruthy();
    const pq = pill('PQC');
    expect(pq.querySelector('.rt-facet-n')!.textContent).toBe('7');
    expect(pill('All')).toBeUndefined();
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  });

  it('a filter click filters the rows, marks the line and writes the URL; a second click removes it', () => {
    renderHome();
    fireEvent.click(pill('FHE'));
    expect(rowTitles()).toEqual(['Bootstrapping on FPGA', 'Unmatched FHE paper']);
    expect(pill('FHE').getAttribute('aria-pressed')).toBe('true');
    expect(pill('PQC').getAttribute('aria-pressed')).toBe('false');
    expect(new URLSearchParams(location.search).get('pill.pill')).toBe('FHE');
    expect(screen.getByText('2 OF 10 PAPERS')).toBeTruthy();
    fireEvent.click(pill('FHE'));
    expect(rowTitles()).toHaveLength(8);
    expect(location.search).toBe('');
  });

  it('Clear filters removes search and filters, and keeps sort and density', () => {
    renderHome();
    fireEvent.click(screen.getByRole('button', { name: 'Compact rows' }));
    fireEvent.click(pill('FHE'));
    fireEvent.input(screen.getByLabelText('Search titles, keywords and authors'), { target: { value: 'bootstrapping' } });
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText('10 OF 10 PAPERS')).toBeTruthy();
    expect(location.search).toBe('?dens=compact');
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  });

  it('lays the filters out in at most four columns', () => {
    expect(facetRows([3, 6, 1])).toBe(3);
    expect(facetRows([5, 1])).toBe(2);
    expect(facetRows([3])).toBe(1);
    expect(facetRows([])).toBe(1);
  });

  it('a search shows an active chip that clears it', () => {
    renderHome();
    const input = screen.getByLabelText('Search titles, keywords and authors') as HTMLInputElement;
    fireEvent.input(input, { target: { value: 'bootstrapping' } });
    expect(rowTitles()).toEqual(['Bootstrapping on FPGA']);
    const chip = screen.getByRole('button', { name: 'Search: bootstrapping' });
    fireEvent.click(chip);
    expect(screen.queryByRole('button', { name: 'Search: bootstrapping' })).toBeNull();
    expect(input.value).toBe('');
    expect(screen.getByText('10 OF 10 PAPERS')).toBeTruthy();
  });

  it('a keyword filter from the URL shows an active chip that clears it (archive)', () => {
    window.history.replaceState(null, '', '/research-digest/archives/?pill.tag=ml-kem&pre=all');
    render(
      <ListSection page="archive" items={pageItems('archive', index, TODAY)} config={PAGE_CONFIG.archive} title="All papers" unit="papers" today={TODAY} runs={runs} accent="#C4C8CE" />,
    );
    expect(rowTitles()).toEqual(['Lattice target paper']);
    fireEvent.click(screen.getByRole('button', { name: 'Keyword: ml kem' }));
    expect(rowTitles()).toHaveLength(5);
    expect(new URLSearchParams(location.search).has('pill.tag')).toBe(false);
  });

  it('pages a group with next and previous', () => {
    renderHome();
    const pqc = screen.getByRole('button', { name: /Post-quantum cryptography/ }).closest('.rt-group') as HTMLElement;
    expect(within(pqc).getByText('1 to 5 of 7')).toBeTruthy();
    expect(within(pqc).getAllByRole('article')).toHaveLength(5);
    const prev = within(pqc).getByRole('button', { name: 'Previous entries' }) as HTMLButtonElement;
    expect(prev.disabled).toBe(true);
    fireEvent.click(within(pqc).getByRole('button', { name: 'Next entries' }));
    expect(within(pqc).getByText('6 to 7 of 7')).toBeTruthy();
    expect(within(pqc).getAllByRole('article')).toHaveLength(2);
    expect((within(pqc).getByRole('button', { name: 'Next entries' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(within(pqc).getByRole('button', { name: 'Previous entries' }));
    expect(within(pqc).getByText('1 to 5 of 7')).toBeTruthy();
  });

  it('collapse all hides every row and expand all brings them back', () => {
    renderHome();
    expect(rowTitles()).toHaveLength(8);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(rowTitles()).toHaveLength(0);
    expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(rowTitles()).toHaveLength(8);
  });

  it('a group header folds only its own group', () => {
    renderHome();
    fireEvent.click(screen.getByRole('button', { name: /Homomorphic encryption/ }));
    expect(rowTitles()).not.toContain('Bootstrapping on FPGA');
    expect(rowTitles()).toHaveLength(6);
  });

  it('the density toggle hides descriptions in compact rows', () => {
    renderHome();
    expect(screen.getAllByText(/^Description of/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Compact rows' }));
    expect(screen.queryAllByText(/^Description of/)).toHaveLength(0);
    expect(new URLSearchParams(location.search).get('dens')).toBe('compact');
  });

  it('sort and group selects change the list', () => {
    renderHome();
    fireEvent.change(screen.getByLabelText('Group'), { target: { value: 'none' } });
    expect(screen.queryByRole('button', { name: 'Collapse all' })).toBeNull();
    expect(rowTitles()).toHaveLength(10);
    fireEvent.change(screen.getByLabelText('Sort'), { target: { value: 'title' } });
    expect(rowTitles()[0]).toBe('Bootstrapping on FPGA');
  });

  it('the date bar offers date presets, From and To, and a RUNS strip', () => {
    window.history.replaceState(null, '', '/research-digest/archives/');
    render(
      <ListSection page="archive" items={pageItems('archive', index, TODAY)} config={PAGE_CONFIG.archive} title="All papers" unit="papers" today={TODAY} runs={runs} accent="#C4C8CE" />,
    );
    expect(screen.getByRole('group', { name: 'When' })).toBeTruthy();
    expect(screen.getByText('RUNS')).toBeTruthy();
    const latest = screen.getByRole('button', { name: 'Latest run' });
    fireEvent.click(latest);
    expect(new URLSearchParams(location.search).get('pre')).toBe('run');
    expect(screen.getByText('10 OF 11 PAPERS')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Run of 4 Dec: 1 papers' }));
    expect(screen.getByText('1 OF 11 PAPERS')).toBeTruthy();
    expect(screen.getByText('Showing Run of 4 Dec 2026. Click a square for one run, or pick dates.')).toBeTruthy();
    const from = screen.getByLabelText('From') as HTMLInputElement;
    expect(from.value).toBe('2026-12-04');
    fireEvent.change(screen.getByLabelText('To'), { target: { value: LATEST } });
    expect(screen.getByText('11 OF 11 PAPERS')).toBeTruthy();
  });

  it('shows the empty text when nothing matches', () => {
    renderHome();
    fireEvent.input(screen.getByLabelText('Search titles, keywords and authors'), { target: { value: 'zzzz' } });
    expect(screen.getByText('Nothing matches these filters.')).toBeTruthy();
  });

  it('row actions toggle Bookmark and To read in rt_lists', () => {
    renderHome();
    const row = screen.getByText('Lattice target paper').closest('article') as HTMLElement;
    fireEvent.click(within(row).getByRole('button', { name: 'Bookmark' }));
    let store = JSON.parse(localStorage.getItem(RT_KEY)!);
    expect(store.saved['/research-digest/posts/target-paper/']).toMatchObject({ title: 'Lattice target paper', kind: 'Paper', cat: 'PQC', tags: ['ml-kem', 'side-channel'] });
    expect(within(row).getByRole('button', { name: 'Remove bookmark' })).toBeTruthy();
    fireEvent.click(within(row).getByRole('button', { name: 'Add to reading list' }));
    store = JSON.parse(localStorage.getItem(RT_KEY)!);
    expect(store.toread['/research-digest/posts/target-paper/']).toBeTruthy();
    expect(store.saved['/research-digest/posts/target-paper/']).toBeUndefined();
  });

  it('a tag row links to the archive filtered by that tag', () => {
    const tagIndex = { ...index, tags: [{ tag: 'ml-kem', label: 'ml-kem', count: 3, field: 'PQC' as Field, fields: [{ field: 'PQC' as Field, n: 3 }], first: '2026-12-04', last: LATEST, latestTitle: 'X', recent: 3, before: 0 }] };
    render(<ListSection page="tags" items={pageItems('tags', tagIndex, TODAY)} config={PAGE_CONFIG.tags} title="All keywords" unit="keywords" today={TODAY} runs={runs} accent="#C4C8CE" />);
    const link = screen.getByRole('link', { name: 'Show these papers in the archive' });
    expect(link.getAttribute('href')).toBe('/research-digest/archives/?pill.tag=ml-kem&pre=all');
  });

  it('the tag link opens the archive on all dates, so older papers with the keyword show', () => {
    const runs5: Run[] = ['2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', LATEST].map((date) => ({ date, counts: runs[0].counts }));
    const archive = () =>
      render(<ListSection page="archive" items={pageItems('archive', index, TODAY)} config={PAGE_CONFIG.archive} title="All papers" unit="papers" today={TODAY} runs={runs5} accent="#C4C8CE" />);
    window.history.replaceState(null, '', '/research-digest/archives/?pill.tag=lattice-crypto');
    archive();
    expect(rowTitles()).not.toContain('Paper old-a');
    cleanup();
    window.history.replaceState(null, '', '/research-digest/archives/?pill.tag=lattice-crypto&pre=all');
    archive();
    expect(screen.getByText(/OF 11 PAPERS/).textContent).toBe('10 OF 11 PAPERS');
    expect(screen.getByRole('button', { name: 'All time' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('tool rows have Bookmark, To read, Repository and Documentation when the tool has them', () => {
    const tool = (name: string, url: string, repo: string) => ({ name, kind: 'Library', org: 'Org', year: 2024, category: 'FHE', license: 'MIT', summary: 'S.', url, repo });
    const toolIndex = { ...index, tools: [tool('Alpha', 'https://docs.example/alpha', 'https://github.com/x/alpha'), tool('Beta', '', 'https://github.com/x/beta')] };
    render(<ListSection page="tools" items={pageItems('tools', toolIndex, TODAY)} config={PAGE_CONFIG.tools} title="All tools" unit="tools" today={TODAY} runs={runs} accent="#83C167" />);
    const alpha = screen.getByText('Alpha').closest('article') as HTMLElement;
    expect(within(alpha).getByRole('button', { name: 'Bookmark' })).toBeTruthy();
    expect(within(alpha).getByRole('button', { name: 'Add to reading list' })).toBeTruthy();
    expect(within(alpha).getByRole('link', { name: 'Repository' }).getAttribute('href')).toBe('https://github.com/x/alpha');
    expect(within(alpha).getByRole('link', { name: 'Documentation' }).getAttribute('href')).toBe('https://docs.example/alpha');
    const beta = screen.getByText('Beta').closest('article') as HTMLElement;
    expect(within(beta).getByRole('link', { name: 'Repository' }).getAttribute('href')).toBe('https://github.com/x/beta');
    expect(within(beta).queryByRole('link', { name: 'Documentation' })).toBeNull();
  });
});

describe('paper links', () => {
  it('reads arXiv and ePrint ids', () => {
    expect(arxivId('https://arxiv.org/abs/2612.14665')).toBe('2612.14665');
    expect(arxivId('https://arxiv.org/pdf/2612.14665v2')).toBe('2612.14665');
    expect(arxivId('https://github.com/x/y')).toBe('');
    expect(eprintId('https://eprint.iacr.org/2026/2195')).toBe('2026/2195');
    expect(eprintId('https://eprint.iacr.org/2026/2195.pdf')).toBe('2026/2195');
    expect(eprintId('')).toBe('');
  });

  it('builds the SOURCE fact', () => {
    expect(sourceFact('https://arxiv.org/abs/2612.14665')).toBe('arXiv 2612.14665');
    expect(sourceFact('https://eprint.iacr.org/2026/2195')).toBe('IACR ePrint 2026/2195');
    expect(sourceFact('https://www.nature.com/articles/x1')).toBe('www.nature.com');
  });

  it('builds the summary request URL like summary-request-js.html', () => {
    const u = summaryRequestUrl('A & B', 'https://arxiv.org/abs/1', 'PQC');
    expect(u).toBe(
      'https://github.com/MaddNik/research-digest/issues/new?labels=summary-request&template=summary-request.yml' +
        '&title=Deep%20summary%20request%3A%20A%20%26%20B&source-url=https%3A%2F%2Farxiv.org%2Fabs%2F1&paper-title=A%20%26%20B&category=PQC',
    );
    expect(summaryRequestUrl('', 'https://x', '')).toContain('title=Deep%20summary%20request%3A%20https%3A%2F%2Fx');
    expect(summaryRequestUrl('', 'https://x', '')).toContain('category=Other');
  });

  it('matches summaries by arXiv or ePrint id, never by an empty id', () => {
    expect(findSummary('https://arxiv.org/abs/2612.14665', sums)?.slug).toBe('target-sum');
    expect(findSummary('https://eprint.iacr.org/2026/2195', sums)?.slug).toBe('fhe-sum');
    expect(findSummary('https://eprint.iacr.org/2026/9999', sums)).toBeNull();
    expect(findSummary('', sums)).toBeNull();
  });
});

describe('PaperPanel', () => {
  it('shows the facts, tags, description and a shortened body that expands', async () => {
    render(<PaperPanel slug="target-paper" onClose={() => {}} />);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('heading', { level: 2 }).textContent).toBe('Lattice target paper');
    expect(within(dialog).getByText('arXiv 2612.14665')).toBeTruthy();
    expect(within(dialog).getByText('SOURCE')).toBeTruthy();
    expect(within(dialog).getByText('ADDED IN')).toBeTruthy();
    expect(within(dialog).getByText('Run of 11 Dec')).toBeTruthy();
    expect(within(dialog).getByText('Post-quantum cryptography')).toBeTruthy();
    expect(within(dialog).getByText('11 DEC 2026')).toBeTruthy();
    expect(within(dialog).getByText('side channel')).toBeTruthy();
    expect(within(dialog).getByText('Description of target-paper.')).toBeTruthy();
    const more = await within(dialog).findByRole('button', { name: 'Read the full write-up' });
    const body = dialog.querySelector('.rt-body') as HTMLElement;
    expect(body.textContent!.length).toBeLessThanOrEqual(421);
    expect(body.textContent!.endsWith('.')).toBe(true);
    fireEvent.click(more);
    expect(body.textContent!.replace(/\s+/g, ' ').length).toBeGreaterThan(LONG.length - 10);
    expect(within(dialog).getByRole('button', { name: 'Show less' })).toBeTruthy();
    expect(within(dialog).getByRole('link', { name: 'Open paper' }).getAttribute('href')).toBe('https://arxiv.org/abs/2612.14665');
  });

  it('offers "View deep summary" when a summary matches the arXiv id', async () => {
    render(<PaperPanel slug="target-paper" onClose={() => {}} />);
    const link = await screen.findByRole('link', { name: 'View deep summary' });
    expect(link.getAttribute('href')).toBe('/research-digest/summaries/target-sum/');
    expect(screen.queryByRole('link', { name: 'Generate deep summary' })).toBeNull();
  });

  it('offers "Generate deep summary" with the request link otherwise', async () => {
    render(<PaperPanel slug="fhe-b" onClose={() => {}} />);
    const link = await screen.findByRole('link', { name: 'Generate deep summary' });
    const href = link.getAttribute('href')!;
    expect(href).toContain('labels=summary-request');
    expect(href).toContain('template=summary-request.yml');
    expect(href).toContain('title=Deep%20summary%20request%3A%20Unmatched%20FHE%20paper');
    expect(href).toContain('category=FHE');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(screen.queryByRole('button', { name: 'Read the full write-up' })).toBeNull();
  });

  it('Bookmark and To read toggle rt_lists', async () => {
    render(<PaperPanel slug="fhe-a" onClose={() => {}} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Bookmark' }));
    expect(screen.getByRole('button', { name: 'Bookmarked' })).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(RT_KEY)!).saved['/research-digest/posts/fhe-a/']).toMatchObject({ kind: 'Paper', cat: 'FHE' });
    const toRead = screen.getByRole('button', { name: 'To read' });
    fireEvent.click(toRead);
    expect(toRead.getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(localStorage.getItem(RT_KEY)!).toread['/research-digest/posts/fhe-a/']).toBeTruthy();
  });

  it('caches bodies per run', async () => {
    fetchMock.mockClear();
    render(<PaperPanel slug="target-paper" onClose={() => {}} />);
    await screen.findByRole('button', { name: 'Read the full write-up' });
    cleanup();
    render(<PaperPanel slug="fhe-a" onClose={() => {}} />);
    await screen.findByText('Short body.');
    expect(fetchMock.mock.calls.filter((c) => String(c[0]).includes('bodies/')).length).toBe(1);
  });

  it('opens one app panel from a row with ?paper=, closes on Escape and returns focus', async () => {
    renderHome(true);
    const title = screen.getByRole('button', { name: 'Lattice target paper' });
    title.focus();
    fireEvent.click(title);
    expect(new URLSearchParams(location.search).get('paper')).toBe('target-paper');
    const dialog = await screen.findByRole('dialog');
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(new URLSearchParams(location.search).has('paper')).toBe(false);
    expect(document.activeElement).toBe(title);
  });

  it('opens one app panel from ?paper= in the URL, also for a paper outside the filter, and closes with the button', async () => {
    window.history.replaceState(null, '', '/research-digest/archives/?paper=old-a&pill.pill=PQC');
    render(
      <>
      <App />
      <ListSection page="archive" items={pageItems('archive', index, TODAY)} config={PAGE_CONFIG.archive} title="All papers" unit="papers" today={TODAY} runs={runs} accent="#C4C8CE" />
      </>,
    );
    const dialog = await screen.findByRole('dialog');
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(within(dialog).getByRole('heading', { level: 2 }).textContent).toBe('Paper old-a');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(location.search).toBe('?pill.pill=PQC');
  });

  it('keeps focus in the panel when the parent re-renders with a new onClose', async () => {
    const outside = document.createElement('button');
    document.body.appendChild(outside);
    outside.focus();
    const { rerender } = render(<PaperPanel slug="fhe-a" onClose={() => {}} />);
    const dialog = await screen.findByRole('dialog');
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    const onClose = vi.fn();
    rerender(<PaperPanel slug="fhe-a" onClose={onClose} />);
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    outside.remove();
  });

  it('the app opens the panel from ?paper= on a page without a list', async () => {
    window.history.replaceState(null, '', '/research-digest/about/?paper=fhe-a');
    render(<App />);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('heading', { level: 2 }).textContent).toBe('Bootstrapping on FPGA');
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  it('back after opening closes the panel', async () => {
    renderHome(true);
    fireEvent.click(screen.getByRole('button', { name: 'Lattice target paper' }));
    await screen.findByRole('dialog');
    window.history.replaceState(null, '', '/research-digest/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});

/** The panel as the app mounts it: open while `?paper=` is set. */
function PanelHost() {
  const [slug, , close] = usePaperParam();
  return slug ? <PaperPanel slug={slug} onClose={close} /> : null;
}

describe('PaperPanel review fixes', () => {
  it('closes when View deep summary navigates in the app', async () => {
    window.history.replaceState(null, '', '/research-digest/?paper=target-paper');
    render(<PanelHost />);
    fireEvent.click(await screen.findByRole('link', { name: 'View deep summary' }));
    expect(location.pathname).toBe('/research-digest/summaries/target-sum/');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('traps Tab and Shift+Tab inside the dialog', async () => {
    render(<PaperPanel slug="fhe-a" onClose={() => {}} />);
    const dialog = await screen.findByRole('dialog');
    const close = within(dialog).getByRole('button', { name: 'Close' });
    const last = within(dialog).getByRole('button', { name: 'To read' });
    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it('says the write-up could not be loaded on a 404, and logs it', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<PaperPanel slug="old-a" onClose={() => {}} />);
    expect(await screen.findByText('The write-up could not be loaded.')).toBeTruthy();
    expect(err).toHaveBeenCalled();
    expect(String(err.mock.calls[0])).toContain('HTTP 404');
    err.mockRestore();
  });

  it('says so on a rejected fetch and retries on the next open', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    fetchMock.mockImplementationOnce(async (url: string) => {
      if (String(url).endsWith('data/index.json')) return new Response(JSON.stringify(index));
      throw new TypeError('network down');
    });
    render(<PaperPanel slug="fhe-a" onClose={() => {}} />);
    expect(await screen.findByText('The write-up could not be loaded.')).toBeTruthy();
    expect(screen.queryByText('Short body.')).toBeNull();
    cleanup();
    render(<PaperPanel slug="fhe-a" onClose={() => {}} />);
    expect(await screen.findByText('Short body.')).toBeTruthy();
    expect(screen.queryByText('The write-up could not be loaded.')).toBeNull();
    err.mockRestore();
  });
});

describe('todayIso', () => {
  it('is the browser-local date as YYYY-MM-DD', () => {
    expect(todayIso(new Date(2026, 11, 21, 23, 59))).toBe('2026-12-21');
    expect(todayIso(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
  });
});
