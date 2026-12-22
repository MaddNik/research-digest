import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { PageHeader } from '../src/components/PageHeader';
import { ROUTES, matchRoute, navigate, redirect } from '../src/routes';
import { stubScrollTo } from './scrollStub';

stubScrollTo();

const go = (path: string) => window.history.replaceState(null, '', path);

beforeEach(() => go('/research-digest/'));
afterEach(() => cleanup());

describe('routes', () => {
  it('cover every page path under the base', () => {
    expect(ROUTES.map((r) => r.path)).toEqual([
      '/', '/analytics/', '/photonics/', '/pqc/', '/fhe/', '/cryptography/', '/hardware-security/',
      '/conferences/', '/summaries/', '/summaries/:slug/', '/resources/', '/tags/', '/archives/',
      '/my-research/', '/search/', '/about/',
    ]);
  });

  it('match paths, slugs and unknown paths', () => {
    expect(matchRoute('/research-digest/')?.route.page).toBe('home');
    expect(matchRoute('/research-digest/pqc/')?.route.page).toBe('PQC');
    const m = matchRoute('/research-digest/summaries/phat/');
    expect(m?.route.page).toBe('reader');
    expect(m?.params.slug).toBe('phat');
    expect(matchRoute('/research-digest/nope/')).toBeNull();
    expect(matchRoute('/elsewhere/')).toBeNull();
  });
});

describe('rail', () => {
  it('renders 16 items in 3 groups, Analytics first under BROWSE, Vault a static link', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Pages' });
    const items = nav.querySelectorAll('a.rt-nav');
    expect(items).toHaveLength(16);
    const heads = [...nav.querySelectorAll('.rt-head')].map((h) => h.textContent);
    expect(heads).toEqual(['TOPICS', 'BROWSE', 'YOU']);
    const labels = [...items].map((a) => a.getAttribute('aria-label'));
    expect(labels[6]).toBe('Analytics');
    expect(labels[0]).toBe('Home');
    expect(labels[15]).toBe('Vault');
    expect(items[15].getAttribute('href')).toBe('/research-digest/vault/');
    expect(screen.getByLabelText('Research tracker, home')).toBeTruthy();
  });

  it('navigates to Conferences with pushState and marks it active with its icon in the accent colour', () => {
    render(<App />);
    const conf = screen.getByRole('link', { name: 'Conferences' });
    fireEvent.click(conf);
    expect(window.location.pathname).toBe('/research-digest/conferences/');
    expect(conf.getAttribute('aria-current')).toBe('page');
    expect((conf.querySelector('.rt-ico') as HTMLElement).style.color).toBe('rgb(232, 193, 28)');
    expect(conf.querySelector('.rt-bar')).toBeNull();
    expect(screen.getByRole('link', { name: 'Home' }).getAttribute('aria-current')).toBeNull();
    expect(document.title).toBe('Conferences | Research tracker');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Conferences');
  });

  it('keeps the query string only when staying on the same page', () => {
    go('/research-digest/conferences/?q=dac');
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Conferences' }));
    expect(window.location.search).toBe('?q=dac');
    fireEvent.click(screen.getByRole('link', { name: 'Tags' }));
    expect(window.location.pathname).toBe('/research-digest/tags/');
    expect(window.location.search).toBe('');
  });

  it('follows back navigation and titles Home plainly', () => {
    render(<App />);
    expect(document.title).toBe('Research tracker');
    fireEvent.click(screen.getByRole('link', { name: 'Analytics' }));
    expect(document.title).toBe('Analytics | Research tracker');
    go('/research-digest/');
    fireEvent(window, new PopStateEvent('popstate'));
    expect(screen.getByRole('link', { name: 'Home' }).getAttribute('aria-current')).toBe('page');
  });

  it('renders a not-found body inside the shell for unknown paths', () => {
    go('/research-digest/no-such-page/');
    render(<App />);
    expect(screen.getByRole('navigation', { name: 'Pages' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Page not found');
  });
});

describe('page header', () => {
  const side = [{ big: 12, unit: 'DAYS', color: '#E8C11C', main: 'DAC', sub: 'San Francisco' }];
  const h1 = (a: string, b: string) => {
    render(<PageHeader kicker="K" h1a={a} h1b={b} lede="L" side={side} sideLabel="NEXT UP" accent="#E8C11C" />);
    return screen.getByRole('heading', { level: 1 }) as HTMLElement;
  };

  it('uses 66 px up to 22 characters', () => {
    expect(h1('Research', ' tracker').style.fontSize).toBe('66px');
    cleanup();
    expect(h1('Abcdefghijk', 'lmnopqrstuv').style.fontSize).toBe('66px'); // 22 chars
  });

  it('uses 48 px above 22 characters and colours h1a with the accent', () => {
    const el = h1('PHAT:', ' PHotonic Accelerator for TFHE');
    expect(el.style.fontSize).toBe('48px');
    expect((el.firstElementChild as HTMLElement).style.color).toBe('rgb(232, 193, 28)');
  });

  it('renders the side rows on the 76 px grid', () => {
    h1('Conferences', '');
    expect(screen.getByText('NEXT UP')).toBeTruthy();
    const row = screen.getByText('DAC').closest('.rt-side-row') as HTMLElement;
    expect(row.style.gridTemplateColumns).toMatch(/^76px minmax\(0(px)?, 1fr\)$/);
    expect(screen.getByText('12')).toBeTruthy();
  });
});

describe('scroll on navigation', () => {
  it('scrolls to the top when the path changes without a hash; not for the same path, a hash, redirect or back', () => {
    const scroll = vi.fn();
    const orig = window.scrollTo;
    window.scrollTo = scroll as unknown as typeof window.scrollTo;
    try {
      navigate('/research-digest/tags/');
      expect(scroll).toHaveBeenCalledTimes(1);
      expect(scroll).toHaveBeenLastCalledWith(0, 0);
      navigate('/research-digest/tags/?q=pqc');
      navigate('/research-digest/summaries/x/#method');
      redirect('/research-digest/archives/');
      window.dispatchEvent(new PopStateEvent('popstate'));
      expect(scroll).toHaveBeenCalledTimes(1);
      navigate('/research-digest/about/');
      expect(scroll).toHaveBeenCalledTimes(2);
    } finally {
      window.scrollTo = orig;
    }
  });
});
