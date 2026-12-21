# Research Tracker

A personal research feed at [MaddNik.github.io/research-digest](https://MaddNik.github.io/research-digest).

Papers, conference notes, and deep summaries, mainly cryptography, hardware security, and optical communications. Published weekly via a cron job that runs on Friday evenings.

## Structure

- `_posts/`: one post per paper, tagged by topic
- `summaries/`: deep summaries generated from source PDFs
- `_data/`: `summaries.yml` (manifest of published summaries), conferences, tools, topics, tag names
- `vault/`: encrypted documents, copied into the site as they are
- `automation/`: polling and publishing scripts (not part of the site build)
- `web/`: the site, a static Vite + Preact + TypeScript app

## The site

The build reads `_posts/`, `_data/`, `summaries/` and `vault/` and never writes them.

- `web/scripts/build-data.ts` turns the posts, data files and deep summaries into JSON in `web/public/data/` (`index.json`, write-ups per run in `bodies/`, deep summary sections in `summaries/`). A post with missing `tags`, `byline` or `description`, or a category outside the five fields, stops the build with an error naming the file.
- `web/src/` holds the app: `routes.ts` (routes and rail), `App.tsx` (shell), `pages/` (one file per page), `components/`, `lib/`, `styles/`.
- `web/scripts/build-routes.ts` writes an HTML shell per route, a page per deep summary, redirect stubs for the old Chirpy URLs (`/posts/<slug>/`, `/tags/<tag>/`, `/categories/<field>/`, `/page<N>/`), `feed.xml`, `sitemap.xml` and `404.html`. `web/public/sw.min.js` retires the old site's service worker.

## Running locally

Requires Node 24.

```
cd web
npm ci
npm run dev           # dev server
npm test              # unit and page tests (Vitest)
npm run build         # build-data, vite build, build-routes; output in web/dist
npm run check-links   # internal links in web/dist
npm run e2e           # render check of the built site at 1440 and 390 px (Playwright, uses the installed Edge)
```

## Deployment

`.github/workflows/pages-deploy.yml` runs on every push to `main`, after a successful Weekly digest run, and on manual dispatch. It installs, tests, builds and link-checks the site in `web/`, then deploys `web/dist` to GitHub Pages.

## Deep summaries

Each paper card has a "Generate Deep Summary" button. Clicking it opens a pre-filled GitHub issue with the `summary-request` label. A poller (`automation/poll-and-summarize.sh`) runs on the WSL host, picks up new issues, generates a summary via Claude, and publishes it to `summaries/`.

To request a summary for a paper not yet in the tracker, open an issue manually with the `summary-request` label and fill in the source URL.

## Bookmarks

Bookmarks are stored in `localStorage` under the key `rt_lists`. Two lists: **Bookmarked** and **To read**. Every paper, deep summary and tool row has a button for each; the My research page shows both lists.
