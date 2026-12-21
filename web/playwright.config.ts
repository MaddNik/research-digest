import { defineConfig } from '@playwright/test';

/**
 * Render check of the built site (web/dist) through `vite preview`. The installed Microsoft Edge is
 * used (`channel: 'msedge'`), so no Playwright browser is downloaded. Run `npm run build` first.
 */
const PORT = 4173;

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: 'msedge',
    headless: true,
  },
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/research-digest/`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
