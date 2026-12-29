import { act, fireEvent, screen, waitFor } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { SUMMARY_GROUPS } from '../src/lib/types';
import { prepareHtml } from '../src/pages/Reader';
import { countLine, index, installSiteHooks, open, rows, summaryDoc } from './siteHarness';

installSiteHooks();

const PHAT = 'phat-photonic-accelerator-for-tfhe-2026-09-10';
const WOLF = 'wolfssl-2026-07-02';

/** Opens the reader of `slug` and waits until its sections are on the page. */
async function openReader(slug: string, hash = '') {
  summaryDoc(slug); // parsed before, so the document arrives at once
  await open(`/summaries/${slug}/${hash}`);
  // The document arrives inside act, so the page it mounts has run its effects before the test acts.
  await act(async () => void (await new Promise((r) => setTimeout(r, 20))));
  expect(document.querySelector('.rd-section')).toBeTruthy();
}

const folds = () => [...document.querySelectorAll<HTMLDetailsElement>('.rd-chapter details')];
/** What a browser does on a click on the row of a chapter; jsdom has no toggle event of its own. */
function press(fold: HTMLDetailsElement) {
  fireEvent.click(fold.querySelector('summary')!);
  fireEvent(fold, new Event('toggle'));
}

describe('Deep summaries list', () => {
  it('lists at least 43 summaries grouped by area, largest area first, with the area pills', async () => {
    await open('/summaries/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Deep summaries');
    const [shown, , total] = countLine().split(' ');
    expect(Number(total)).toBeGreaterThanOrEqual(43);
    expect(Number(shown)).toBe(Number(total));
    const groups = [...document.querySelectorAll('.rt-ghead')].map((g) => g.firstElementChild!.textContent);
    expect(groups.length).toBeGreaterThan(1);
    expect(groups.every((g) => (SUMMARY_GROUPS as readonly string[]).includes(g!))).toBe(true);
    const sizes = [...document.querySelectorAll('.rt-ghead')].map((g) => parseInt(g.lastElementChild!.textContent!, 10));
    expect(sizes.reduce((a, b) => a + b, 0)).toBe(Number(total));
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
    const pills = [...document.querySelectorAll('.rt-facet-label')].map((p) => p.textContent);
    expect(pills).toEqual(expect.arrayContaining(groups));
  });

  it('a row opens its reader in the app, with the summary title in the browser tab', async () => {
    await open('/summaries/');
    const link = rows()[0].querySelector('a.rt-title') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toMatch(/^\/research-digest\/summaries\/[^/]+\/$/);
    const slug = link.getAttribute('href')!.split('/')[3];
    const title = index.sums.find((s) => s.slug === slug)!.title;
    fireEvent.click(link);
    expect(location.pathname).toBe(`/research-digest/summaries/${slug}/`);
    await waitFor(() => expect(document.querySelector('.rd-section')).toBeTruthy());
    expect(document.title).toBe(`${title} | Research tracker`);
  });
});

describe('Reader', () => {
  it('PHAT: title, result, key numbers, chart and what to read with care', async () => {
    const { story } = summaryDoc(PHAT);
    await openReader(PHAT);
    expect(document.title).toBe('PHAT: PHotonic Accelerator for TFHE | Research tracker');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('PHAT: PHotonic Accelerator for TFHE');
    expect(screen.getByText('DEEP SUMMARY / ARXIV 2609.11613 / 10 SEP 2026')).toBeTruthy();
    expect(screen.getByText(story!.result)).toBeTruthy();
    expect([...document.querySelectorAll('.rd-figures dt')].map((e) => e.textContent)).toEqual(['1.41 to 1.80×', '2.14 to 5.10×', '8.1×', '10×']);
    expect(document.querySelectorAll('.rd-brief .pc-bar')).toHaveLength(8);
    expect([...document.querySelectorAll('.rd-brief section:last-child p')].map((e) => e.textContent)).toEqual(story!.care);
  });

  it('PHAT: each chapter has its picture and, under it, its sections of the full text', async () => {
    const doc = summaryDoc(PHAT);
    await openReader(PHAT);
    const chapters = [...document.querySelectorAll('.rd-chapter')];
    expect(chapters.map((c) => c.querySelector('h2')!.textContent)).toEqual(doc.story!.chapters.map((c) => c.heading));
    expect(chapters.every((c) => c.querySelector('figure.pc'))).toBe(true);
    chapters.forEach((c, i) => expect([...c.querySelectorAll('.rd-section > h3')].map((h) => h.id)).toEqual(doc.story!.chapters[i].sections.map((n) => doc.sections[n].id)));
    expect(document.querySelectorAll('.rd-section')).toHaveLength(doc.sections.length);
    expect(folds()[1].querySelector('summary')!.textContent).toBe('Full text, 3 sections5 minOPCM devices; BFU and OPCM photonic multiplier (PMult) microarchitecture; Accuracy of the OPCM FFT unit');
    expect([...document.querySelectorAll('.rd-text table')].every((t) => t.parentElement!.classList.contains('rd-table'))).toBe(true);
  });

  it('a row opens its own chapter, the button opens and closes all', async () => {
    await openReader(PHAT);
    expect(folds().map((d) => d.open)).toEqual([false, false, false, false, false, false]);
    press(folds()[2]);
    expect(folds().map((d) => d.open)).toEqual([false, false, true, false, false, false]);
    const all = screen.getByRole('button', { name: /^Open all/ });
    fireEvent.click(all);
    await waitFor(() => expect(folds().every((d) => d.open)).toBe(true));
    expect(all.textContent).toMatch(/^Close all full text/);
    expect(all.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(all);
    await waitFor(() => expect(folds().some((d) => d.open)).toBe(false));
  });

  it('closing from the row while it is held at the top brings the chapter back', async () => {
    await openReader(PHAT);
    const fold = folds()[2];
    press(fold);
    const into = vi.fn();
    fold.scrollIntoView = into;
    vi.spyOn(fold, 'getBoundingClientRect').mockReturnValue({ top: -900 } as DOMRect);
    press(fold);
    expect(fold.open).toBe(false);
    expect(into).toHaveBeenCalledWith({ block: 'center' });
  });

  it('a link to a section opens the chapter it is under', async () => {
    const { sections, story } = summaryDoc(PHAT);
    const n = story!.chapters[3].sections[1];
    await openReader(PHAT, '#' + sections[n].id);
    await waitFor(() => expect(folds()[3].open).toBe(true));
    expect(folds().filter((d) => d.open)).toHaveLength(1);
  });

  it('puts the maths glyph defs in the page once and aligns formulas from data-va', async () => {
    await openReader(PHAT);
    expect(document.querySelectorAll('.rd-defs')).toHaveLength(1);
    const use = document.querySelector('.rd-text .math svg use')!;
    const target = use.getAttribute('href') ?? use.getAttribute('xlink:href');
    expect(target).toMatch(/^#MJX-/);
    expect(document.querySelector('.rd-defs ' + CSS.escape(target!).replace(/^\\#/, '#'))).toBeTruthy();
    const span = document.querySelector('.rd-text .math[data-va]') as HTMLElement;
    expect(span.style.verticalAlign).toBe(span.dataset.va);
  });

  it('Open paper goes to the source, Bookmark saves the summary', async () => {
    await openReader(PHAT);
    expect(screen.getByRole('link', { name: 'Open paper' }).getAttribute('href')).toBe('https://arxiv.org/abs/2609.11613');
    fireEvent.click(screen.getByRole('button', { name: 'Bookmark' }));
    expect((await screen.findByRole('button', { name: 'Bookmarked' })).getAttribute('aria-pressed')).toBe('true');
    expect(Object.keys(JSON.parse(localStorage.getItem('rt_lists')!).saved)).toEqual([`/research-digest/summaries/${PHAT}/`]);
  });

  it('a summary without a story shows its reading time and the full text, with its links', async () => {
    const doc = summaryDoc(WOLF);
    const { story } = doc;
    doc.story = null;
    try {
      const want = [...doc.sections.map((s) => s.html).join('').matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
      expect(want.length).toBeGreaterThan(5);
      await openReader(WOLF);
      expect(screen.getByText(/^\d+ minute read$/)).toBeTruthy();
      expect(document.querySelector('details, .rd-way, .rd-figures')).toBeNull();
      expect([...document.querySelectorAll('.rd-section > h3')].map((h) => h.id)).toEqual(doc.sections.map((s) => s.id));
      expect([...document.querySelectorAll('.rd-text a[href]')].map((a) => a.getAttribute('href'))).toEqual(want);
    } finally {
      doc.story = story;
    }
  });

  it('an unknown slug shows a not-found note with a link back to the list', async () => {
    await open('/summaries/no-such-summary/');
    expect(screen.getByText(/no deep summary at this address/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'All deep summaries' }).getAttribute('href')).toBe('/research-digest/summaries/');
  });

  it('shows loading text, then an error when the document cannot be fetched', async () => {
    let fail!: () => void;
    const real = vi.mocked(fetch).getMockImplementation()!;
    vi.mocked(fetch).mockImplementation((url) =>
      String(url).includes('data/summaries/') ? new Promise<Response>((r) => (fail = () => r(new Response('gone', { status: 500 })))) : real(url),
    );
    try {
      await open(`/summaries/${PHAT}/`);
      expect(screen.getByRole('status').textContent).toMatch(/^Loading/);
      await act(async () => fail());
      await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/could not be loaded.*HTTP 500/));
    } finally {
      vi.mocked(fetch).mockImplementation(real);
    }
  });
});

describe('prepareHtml', () => {
  it('drops href and src outside http, https, mailto, relative and #', () => {
    const bad = [' JaVaScript:alert(1)', 'java\tscript:alert(1)', '&#106;avascript:alert(1)', 'data:text/html,x', 'vbscript:x', 'file:///c:/x'];
    for (const h of bad) {
      const out = prepareHtml(`<a href="${h}">x</a><img src="${h}" alt="">`);
      expect(out, h).not.toMatch(/href=|src=/);
    }
    const good = ['https://a.org/x', 'http://a.org', 'mailto:a@b.org', '#sec', '/research-digest/summaries/s/assets/f.png', 'assets/f.png', '../x'];
    for (const h of good) {
      const out = prepareHtml(`<a href="${h}">x</a>`);
      expect(new DOMParser().parseFromString(out, 'text/html').querySelector('a')!.getAttribute('href'), h).toBe(h);
    }
    for (const src of ['assets/fig1.png', './assets/fig1.png', '/research-digest/summaries/s/assets/f.png', 'https://a.org/f.png']) {
      const img = new DOMParser().parseFromString(prepareHtml('<img src="' + src + '" alt="f">'), 'text/html').querySelector('img')!;
      expect(img.getAttribute('src'), src).toBe(src);
    }
  });

  it('keeps maths glyph references, aligns maths and wraps tables', () => {
    const out = prepareHtml('<span class="math" data-va="-0.5ex"><svg><use href="#MJX-1"></use><use xlink:href="javascript:x"></use></svg></span><table><tr><td>1</td></tr></table>');
    const d = new DOMParser().parseFromString(out, 'text/html');
    const uses = d.querySelectorAll('use');
    expect(uses[0].getAttribute('href')).toBe('#MJX-1');
    expect(uses[1].getAttribute('xlink:href')).toBeNull();
    expect((d.querySelector('.math') as HTMLElement).style.verticalAlign).toBe('-0.5ex');
    expect(d.querySelector('table')!.parentElement!.className).toBe('rd-table');
  });

  it('gives a numbered equation its minimum width', () => {
    const d = new DOMParser().parseFromString(prepareHtml('<div class="math-display" data-mw="75.5ex"><svg width="100%"></svg></div>'), 'text/html');
    expect(d.querySelector('svg')!.style.minWidth).toBe('75.5ex');
  });

  it('marks inline formulas wider than a phone column so they scroll in their own box', () => {
    const out = prepareHtml('<span class="math" data-va="-1ex"><svg width="90.5ex"></svg></span><span class="math"><svg width="12ex"></svg></span>');
    const [wide, narrow] = new DOMParser().parseFromString(out, 'text/html').querySelectorAll('.math');
    expect(wide.classList.contains('math-wide')).toBe(true);
    expect(narrow.classList.contains('math-wide')).toBe(false);
  });
});

