/**
 * The pictures of README.md, written to docs/img/: pages of the built site and the update diagram.
 *
 *   npm run build && npm run readme-images
 *
 * Uses the installed Microsoft Edge, as the render check does.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Page } from '@playwright/test';
import { preview } from 'vite';

const DOCS = resolve(import.meta.dirname, '../../docs');
const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

interface Shot {
  name: string;
  path: string;
  size?: typeof DESKTOP;
  /** Brings the part to show on screen. */
  prepare?: (page: Page) => Promise<unknown>;
}

/** Scrolls until the section with this heading starts just below the top edge. */
const toHeading = (name: string) => (page: Page) =>
  page.getByRole('heading', { level: 2, name }).evaluate((h) => window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 32));

const SHOTS: Shot[] = [
  { name: 'home', path: '' },
  { name: 'paper', path: '', prepare: (page) => page.locator('button.rt-title').first().click() },
  { name: 'conferences', path: 'conferences/', prepare: toHeading('Conferences') },
  { name: 'analytics', path: 'analytics/' },
  { name: 'summary', path: 'summaries/phat-photonic-accelerator-for-tfhe-2026-09-10/' },
  { name: 'phone-home', path: '', size: PHONE },
  { name: 'phone-conferences', path: 'conferences/', size: PHONE, prepare: toHeading('Conferences') },
  { name: 'phone-topics', path: '', size: PHONE, prepare: (page) => page.getByRole('button', { name: 'Topics' }).click() },
];

const server = await preview({ preview: { port: 4180 } });
const browser = await chromium.launch({ channel: 'msedge' });
try {
  const base = server.resolvedUrls!.local[0];
  for (const { name, path, size = DESKTOP, prepare } of SHOTS) {
    const page = await browser.newPage({ viewport: size, reducedMotion: 'reduce' });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await prepare?.(page);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${DOCS}/img/${name}.png` });
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 1200, height: 100 }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(`${DOCS}/updates.html`).href);
  await page.screenshot({ path: `${DOCS}/img/updates.png`, fullPage: true });
} finally {
  await browser.close();
  await server.close();
}
