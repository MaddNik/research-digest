import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { SUMMARY_GROUPS } from '../src/lib/types';
import { prepareHtml } from '../src/pages/Reader';
import { countLine, index, installSiteHooks, open, rows, summaryDoc } from './siteHarness';

installSiteHooks();

const PHAT = 'phat-photonic-accelerator-for-tfhe-2026-09-10';
const WOLF = 'wolfssl-2026-07-02';

/** Opens the reader of `slug` and waits until its sections are on the page. */
async function openReader(slug: string) {
  await open(`/summaries/${slug}/`);
  await screen.findByRole('navigation', { name: 'Contents' });
}

const sidePanel = () => document.querySelector('.rt-side') as HTMLElement;
const sideRow = (unit: string) => [...sidePanel().querySelectorAll('.rt-side-row')].find((r) => r.querySelector('.rt-side-unit')!.textContent === unit) as HTMLElement;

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
    const pills = [...document.querySelectorAll('button[aria-pressed] .rt-pill-label')].map((p) => p.textContent);
    expect(pills).toEqual(expect.arrayContaining(['All', ...groups]));
  });

  it('a row opens its reader in the app, with the summary title in the browser tab', async () => {
    await open('/summaries/');
    const link = rows()[0].querySelector('a.rt-title') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toMatch(/^\/research-digest\/summaries\/[^/]+\/$/);
    const slug = link.getAttribute('href')!.split('/')[3];
    const title = index.sums.find((s) => s.slug === slug)!.title;
    fireEvent.click(link);
    expect(location.pathname).toBe(`/research-digest/summaries/${slug}/`);
    await screen.findByRole('navigation', { name: 'Contents' });
    expect(document.title).toBe(`${title} | Research tracker`);
  });
});

describe('Reader', () => {
  it('PHAT: header, side panel counts from the document and a contents entry per section', async () => {
    const doc = summaryDoc(PHAT);
    await openReader(PHAT);
    expect(document.title).toBe('PHAT: PHotonic Accelerator for TFHE | Research tracker');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('PHAT: PHotonic Accelerator for TFHE');
    expect(screen.getByText('DEEP SUMMARY / ARXIV 2609.11613 / 10 SEP 2026')).toBeTruthy();
    expect(screen.getByText(doc.meta)).toBeTruthy();
    expect(sidePanel().querySelector('.rt-side-label')!.textContent).toBe('IN THIS SUMMARY');
    expect(sideRow('TABLES').querySelector('.rt-side-big')!.textContent).toBe('4');
    expect(sideRow('FIGURE').querySelector('.rt-side-big')!.textContent).toBe('1');
    expect(sideRow('SECTIONS').querySelector('.rt-side-big')!.textContent).toBe(String(doc.sections.length));

    const toc = within(screen.getByRole('navigation', { name: 'Contents' })).getAllByRole('link');
    expect(toc.map((a) => a.getAttribute('href'))).toEqual(doc.sections.map((s) => '#' + s.id));
    for (const s of doc.sections) expect(document.getElementById(s.id)!.tagName).toBe('H2');
    expect(document.querySelectorAll('.rd-body table')).toHaveLength(4);
    expect([...document.querySelectorAll('.rd-body table')].every((t) => t.parentElement!.classList.contains('rd-table'))).toBe(true);
  });

  it('puts the maths glyph defs in the page once and aligns formulas from data-va', async () => {
    await openReader(PHAT);
    expect(document.querySelectorAll('.rd-defs')).toHaveLength(1);
    const use = document.querySelector('.rd-body .math svg use')!;
    const target = use.getAttribute('href') ?? use.getAttribute('xlink:href');
    expect(target).toMatch(/^#MJX-/);
    expect(document.querySelector('.rd-defs ' + CSS.escape(target!).replace(/^\\#/, '#'))).toBeTruthy();
    const span = document.querySelector('.rd-body .math[data-va]') as HTMLElement;
    expect(span.style.verticalAlign).toBe(span.dataset.va);
  });

  it('Open paper goes to the source and Back to deep summaries to the list', async () => {
    await openReader(PHAT);
    expect(screen.getByRole('link', { name: 'Open paper' }).getAttribute('href')).toBe('https://arxiv.org/abs/2609.11613');
    const back = screen.getByRole('link', { name: 'Back to deep summaries' });
    expect(back.getAttribute('href')).toBe('/research-digest/summaries/');
    fireEvent.click(back);
    expect(location.pathname).toBe('/research-digest/summaries/');
  });

  it('links inside a summary keep their href', async () => {
    const want = [...summaryDoc(WOLF).sections.map((s) => s.html).join('').matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
    expect(want.length).toBeGreaterThan(5);
    await openReader(WOLF);
    const got = [...document.querySelectorAll('.rd-body section a[href]')].map((a) => a.getAttribute('href'));
    expect(got).toEqual(want);
  });

  /** Runs `body` with a fake IntersectionObserver whose instances are collected; removes it afterwards. */
  async function withFakeObserver(body: (observers: { cb: IntersectionObserverCallback; els: Element[] }[]) => Promise<void>) {
    const observers: { cb: IntersectionObserverCallback; els: Element[] }[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        els: Element[] = [];
        constructor(cb: IntersectionObserverCallback) {
          observers.push({ cb, els: this.els });
        }
        observe(el: Element) {
          this.els.push(el);
        }
        unobserve() {}
        disconnect() {}
      },
    );
    try {
      await body(observers);
    } finally {
      // Not vi.unstubAllGlobals: that would also drop the harness fetch stub.
      delete (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver;
    }
  }

  const fire = (o: { cb: IntersectionObserverCallback }, target: Element, isIntersecting: boolean) =>
    act(() => o.cb([{ target, isIntersecting } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));
  const currentHref = () => screen.getByRole('navigation', { name: 'Contents' }).querySelector('[aria-current="location"]')!.getAttribute('href');

  it('highlights the section in view in the contents list', async () => {
    await withFakeObserver(async (observers) => {
      await openReader(PHAT);
      const doc = summaryDoc(PHAT);
      await waitFor(() => expect(observers.length).toBeGreaterThan(0));
      const o = observers.at(-1)!;
      expect(o.els.map((e) => e.id)).toEqual(doc.sections.map((s) => s.id));
      fire(o, o.els[3], true);
      expect(currentHref()).toBe('#' + doc.sections[3].id);
    });
  });

  it('scrolling up out of a heading with none in the band highlights the section above', async () => {
    await withFakeObserver(async (observers) => {
      await openReader(PHAT);
      const doc = summaryDoc(PHAT);
      await waitFor(() => expect(observers.length).toBeGreaterThan(0));
      const o = observers.at(-1)!;
      fire(o, o.els[4], true);
      expect(currentHref()).toBe('#' + doc.sections[4].id);
      // Headings 0 to 3 are above the viewport, 4 on leaves the band downwards: the reader is in section 3's body.
      o.els.forEach((el, i) => vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ top: i <= 3 ? -400 + i : 300 + i } as DOMRect));
      fire(o, o.els[4], false);
      expect(currentHref()).toBe('#' + doc.sections[3].id);
    });
  });

  it('the phone contents toggle controls the list and folds after a section link is tapped', async () => {
    await openReader(PHAT);
    const nav = screen.getByRole('navigation', { name: 'Contents' });
    const toggle = within(nav).getByRole('button');
    const list = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    expect(list.classList.contains('rd-toc-list')).toBe(true);
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(list.classList.contains('open')).toBe(true);
    fireEvent.click(within(list).getAllByRole('link')[2]);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(list.classList.contains('open')).toBe(false);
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

  it('marks inline formulas wider than a phone column so they scroll in their own box', () => {
    const out = prepareHtml('<span class="math" data-va="-1ex"><svg width="90.5ex"></svg></span><span class="math"><svg width="12ex"></svg></span>');
    const [wide, narrow] = new DOMParser().parseFromString(out, 'text/html').querySelectorAll('.math');
    expect(wide.classList.contains('math-wide')).toBe(true);
    expect(narrow.classList.contains('math-wide')).toBe(false);
  });
});

