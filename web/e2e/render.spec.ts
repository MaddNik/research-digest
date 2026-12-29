import { expect, test, type Page } from '@playwright/test';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ROUTES } from '../src/routes';

/**
 * Every route at desktop and phone width: loads with no console errors, no horizontal overflow, and a
 * full-page screenshot in the project's reports/screens/ (outside the git repo). Plus one deep summary
 * with figures, one old /posts/<slug>/ stub, and the retirement of the old Chirpy service worker.
 */
const BASE = '/research-digest';
const SCREENS = fileURLToPath(new URL('../../../../reports/screens/', import.meta.url));
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const WIDTHS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'phone', width: 390, height: 844 },
];
const READER = 'phat-photonic-accelerator-for-tfhe-2026-09-10';
const STUB = readdirSync(DIST + 'posts')[0];

const pages = [
  ...ROUTES.filter((r) => !r.path.includes(':')).map((r) => ({ name: r.page, path: r.path })),
  { name: 'reader-phat', path: `/summaries/${READER}/` },
];

/** Collects console errors and uncaught exceptions of a page. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

async function settle(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('main')).toBeVisible();
}

const overflow = (page: Page) =>
  page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));

/** The first screen as the visitor sees it, and the whole page. */
async function shoot(page: Page, name: string) {
  await page.screenshot({ path: `${SCREENS}${name}.png` });
  await page.screenshot({ path: `${SCREENS}${name}-full.png`, fullPage: true });
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

for (const w of WIDTHS) {
  test.describe(`${w.name} ${w.width}x${w.height}`, () => {
    test.use({ viewport: { width: w.width, height: w.height } });

    for (const p of pages) {
      test(`${p.path}`, async ({ page }) => {
        const errors = watchErrors(page);
        await page.goto(BASE + p.path);
        await settle(page);
        if (p.name === 'reader-phat') {
          const imgs = page.locator('main img');
          expect(await imgs.count()).toBeGreaterThan(0);
          // Every figure decoded (a broken src leaves naturalWidth 0).
          await imgs.evaluateAll((els) =>
            Promise.all((els as HTMLImageElement[]).map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r))))),
          );
          const broken = await imgs.evaluateAll((els) => (els as HTMLImageElement[]).filter((i) => !i.naturalWidth).map((i) => i.src));
          expect(broken).toEqual([]);
        }
        const o = await overflow(page);
        // The current page's rail item, or the menu holding it, is on screen.
        const item = await page.evaluate(() => {
          const a = document.querySelector('.rt-rail [aria-current]');
          if (!a) return null;
          const r = a.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, vw: window.innerWidth, vh: window.innerHeight };
        });
        if (w.width < 760 && item) {
          expect(item.left).toBeGreaterThanOrEqual(0);
          expect(item.right).toBeLessThanOrEqual(item.vw);
          expect(item.bottom).toBeLessThanOrEqual(item.vh);
          expect(item.top).toBeGreaterThan(item.vh / 2);
        }
        await shoot(page, `${slug(p.name)}-${w.width}`);
        expect(o.scrollWidth).toBeLessThanOrEqual(o.innerWidth);
        expect(errors).toEqual([]);
      });
    }

    if (w.name === 'phone')
      for (const name of ['Topics', 'More'])
        test(`the ${name} menu opens above the bar, on screen`, async ({ page }) => {
          await page.goto(`${BASE}/`);
          await settle(page);
          const button = page.getByRole('button', { name });
          await button.click();
          const menu = (await page.getByRole('group', { name }).boundingBox())!;
          const bar = (await button.boundingBox())!;
          expect(menu.x).toBeGreaterThanOrEqual(0);
          expect(menu.x + menu.width).toBeLessThanOrEqual(w.width);
          expect(menu.y).toBeGreaterThan(0);
          expect(menu.y + menu.height).toBeLessThanOrEqual(bar.y + 1);
          await page.screenshot({ path: `${SCREENS}menu-${name.toLowerCase()}-${w.width}.png` });
        });

    test('a calendar entry opens its event on screen; back closes it', async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`${BASE}/conferences/`);
      await settle(page);
      const bar = page.locator('[data-bar]').first();
      const id = (await bar.getAttribute('data-bar'))!.slice(2);
      await bar.click();
      const dialog = page.getByRole('dialog', { name: 'Event' });
      await expect(dialog.getByRole('heading', { name: id })).toBeInViewport();
      await expect(dialog.getByRole('link', { name: 'Conference website' })).toBeInViewport();
      const o = await overflow(page);
      expect(o.scrollWidth).toBeLessThanOrEqual(o.innerWidth);
      await page.screenshot({ path: `${SCREENS}conf-event-${w.width}.png` });
      await page.goBack();
      await expect(dialog).toHaveCount(0);
      await expect(page.getByRole('region', { name: 'Calendar' })).toBeVisible();
      expect(errors).toEqual([]);
    });

    for (const path of ['/conferences/', '/'])
      test(`an event name in the side panel of ${path} scrolls to the event`, async ({ page }) => {
        await page.goto(`${BASE}${path}`);
        await settle(page);
        const link = page.locator('a.rt-side-main').last();
        const name = (await link.textContent())!.trim();
        await link.click();
        await expect(page.locator('.rt-row .rt-title', { hasText: name })).toBeInViewport();
        await expect(page).toHaveURL(new RegExp(`${BASE}/conferences/[^=]*$|pg\\.`));
      });

    test(`old /posts/<slug>/ stub redirects to the paper panel`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`${BASE}/posts/${STUB}/`);
      await page.waitForURL((u) => u.searchParams.get('paper') === STUB);
      await settle(page);
      await expect(page.getByRole('dialog')).toBeVisible();
      const o = await overflow(page);
      await shoot(page, `posts-stub-${w.width}`);
      expect(o.scrollWidth).toBeLessThanOrEqual(o.innerWidth);
      expect(errors).toEqual([]);
    });
  });
}

test('a deep summary opened with a #section hash lands on that heading', async ({ page }) => {
  await page.goto(`${BASE}/summaries/${READER}/`);
  await settle(page);
  const id = await page.locator('.rd-section > h3').nth(6).getAttribute('id');
  expect(id).toBeTruthy();
  await page.goto('about:blank');
  await page.goto(`${BASE}/summaries/${READER}/#${id}`);
  await settle(page);
  await expect
    .poll(() => page.evaluate((i) => Math.round(document.getElementById(i)!.getBoundingClientRect().top), id!), { timeout: 10_000 })
    .toBeLessThan(200);
  const top = await page.evaluate((i) => document.getElementById(i)!.getBoundingClientRect().top, id!);
  expect(top).toBeGreaterThanOrEqual(0);
  console.log(`hash #${id}: heading top ${Math.round(top)} px, scrollY ${await page.evaluate(() => Math.round(scrollY))}`);
});

for (const w of WIDTHS) {
  test(`reading a deep summary, ${w.name}: a chapter opens in place, its row stays in view and closes it`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: w.width, height: w.height });
    await page.goto(`${BASE}/summaries/${READER}/`);
    await settle(page);
    await page.getByRole('button', { name: 'Bookmark' }).click();
    await expect(page.getByRole('button', { name: 'Bookmarked' })).toBeVisible();
    const fold = page.locator('.rd-chapter details').nth(3), row = fold.locator('summary');
    const top = async () => Math.round((await row.boundingBox())!.y);
    await row.scrollIntoViewIfNeeded();
    const before = await top();
    await row.click();
    await expect(fold).toHaveAttribute('open', '');
    expect(await top()).toBe(before);
    const text = (await fold.locator('.rd-text').first().boundingBox())!.y;
    expect(text - before).toBeGreaterThan(30);
    expect(text - before).toBeLessThan(180);
    await page.mouse.move(w.width / 2, w.height / 2);
    await page.mouse.wheel(0, 900);
    await expect.poll(top).toBe(53);
    await row.click();
    await expect(fold).not.toHaveAttribute('open', '');
    await expect.poll(async () => { const y = await top(); return y > 53 && y < w.height - 80; }).toBe(true);

    await page.getByRole('button', { name: /^Open all/ }).click();
    await expect(page.locator('.rd-chapter details[open]')).toHaveCount(6);
    // Every figure has been judged and is visible; the one of this paper is ink on paper.
    await expect(page.locator('.rd-text figure').first()).toHaveClass(/paper/);
    const o = await overflow(page);
    expect(o.scrollWidth).toBeLessThanOrEqual(o.innerWidth);
    expect(errors).toEqual([]);
  });
}

/** A stand-in for the Chirpy worker: an offline cache filled on install and a cache-first fetch handler. */
const OLD_WORKER = `
const CACHE = 'chirpy-test-cache';
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.add('${BASE}/')).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))));
`;

test('the new build retires an old worker registered at /research-digest/sw.min.js', async ({ page, context }) => {
  // 1. Serve the old worker at its real path and register it, as the Chirpy site did.
  await context.route(`**${BASE}/sw.min.js`, (r) =>
    r.fulfill({ contentType: 'text/javascript', body: OLD_WORKER, headers: { 'cache-control': 'no-store' } }),
  );
  await page.goto(`${BASE}/about/`);
  const before = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.register('/research-digest/sw.min.js');
    await navigator.serviceWorker.ready;
    // Another Pages project on the same origin: its cache holds no request under /research-digest/ and must survive.
    await (await caches.open('other-cache')).put('/other-project/', new Response('other project'));
    return { scope: reg.scope, script: reg.active?.scriptURL, caches: await caches.keys() };
  });
  console.log('old worker registered:', JSON.stringify(before));
  expect(before.scope).toMatch(/\/research-digest\/$/);
  expect(before.caches).toContain('chirpy-test-cache');
  expect(before.caches).toContain('other-cache');

  // 2. Serve the real build again and load a page: the update check fetches the new sw.min.js.
  await context.unroute(`**${BASE}/sw.min.js`);
  let reloads = 0;
  await page.goto(`${BASE}/`);
  page.on('framenavigated', (f) => f === page.mainFrame() && reloads++);
  // The new worker reloads the page it controls when it activates, which can cut this call short.
  await page
    .evaluate(async () => (await navigator.serviceWorker.getRegistration('/research-digest/'))?.update())
    .catch(() => undefined);

  // 3. The new worker deletes the old worker's cache, keeps the unrelated one and unregisters itself.
  await expect
    .poll(
      async () =>
        page
          .evaluate(async () => ({
            registrations: (await navigator.serviceWorker.getRegistrations()).length,
            caches: await caches.keys(),
          }))
          .catch(() => null),
      { timeout: 20_000 },
    )
    .toEqual({ registrations: 0, caches: ['other-cache'] });
  const kept = await page.evaluate(async () => (await (await caches.open('other-cache')).keys()).map((r) => new URL(r.url).pathname));
  expect(kept).toEqual(['/other-project/']);
  console.log(`after new build: registrations 0, caches [other-cache] holding ${JSON.stringify(kept)}, page reloaded by the worker ${reloads} time(s)`);
});

for (const w of WIDTHS) {
  test(`heatmap tick labels sit over their run's cells at ${w.width} px`, async ({ page }) => {
    await page.setViewportSize({ width: w.width, height: w.height });
    await page.goto(`${BASE}/analytics/`);
    await settle(page);
    const off = await page.evaluate(() => {
      const cells = [...document.querySelectorAll('[data-heat-row]')][0].querySelectorAll('.rt-heat-cell');
      const ticks = [...document.querySelectorAll('[data-tick]')] as HTMLElement[];
      const mid = (r: DOMRect) => r.left + r.width / 2;
      return ticks.map((t) => {
        const i = Number(t.dataset.tick);
        const label = (t.firstElementChild as HTMLElement).getBoundingClientRect();
        const cell = cells[i].getBoundingClientRect();
        // First and last labels are held inside the axis: they must cover their cell instead of centring on it.
        const ok = i === 0 ? Math.abs(label.left - cell.left) < 1 : i === cells.length - 1 ? Math.abs(label.right - cell.right) < 1 : Math.abs(mid(label) - mid(cell)) < 1;
        return { i, runs: cells.length, ok, labelMid: Math.round(mid(label)), cellMid: Math.round(mid(cell)), left: label.left, right: label.right };
      });
    });
    console.log(`heatmap ${w.width}: ${JSON.stringify(off)}`);
    expect(off.length).toBeGreaterThan(1);
    expect(off.filter((o) => !o.ok)).toEqual([]);
    // Neighbouring labels never overlap.
    for (let k = 1; k < off.length; k++) expect(off[k].left - off[k - 1].right, `ticks ${off[k - 1].i} and ${off[k].i}`).toBeGreaterThanOrEqual(0);
  });
}
