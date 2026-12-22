# Compact Summary — Research Tracker session

> Compacted context from the long-running "research-tracker" Claude Code session
> (cwd `/home/nik/research-material`, repo `MaddNik/research-digest`).
>
> **Status check 2026-07-24:** sections 1-6 below are the original compacted
> history and are left as-is for context. Section 7 ("Most Recent Work &
> Pending") described work that has since been completed — see the
> **Update 2026-07-24** block appended after it for current state.
>
> **Front end since 2026-12-21:** the Jekyll + Chirpy site was replaced by a
> Vite + Preact + TypeScript app in `web/`. Section 9 describes it. Front-end
> statements in sections 2 and 3 (Chirpy, `_config.yml`, `_layouts/`,
> `_includes/`, `_tabs/`, htmlproofer) are marked SUPERSEDED there; the
> automation content is SUPERSEDED since 2026-12-22 by section 10: the cron
> jobs, shell scripts, OpenRouter harness and Stop hook no longer exist.

## 1. Primary Request and Intent

Building a **personal research-tracking website** on GitHub Pages. Original ask: a cron job that weekly (Fridays) scrubs the internet for research papers on **Photonics, PQC, FHE, cryptography, and hardware security**, producing a blog-format report with titles, short summaries, and source hyperlinks.

Evolved into a full personal research dashboard. Cumulative requirements:
- Per-topic category pages; one post per paper; per-paper tags (show topic/subheading, not hashtags).
- Click-to-popup **modal** for long summaries, linking to source.
- **Conferences** tracker (monthly), grouped by continent (location, focus, dates, link).
- Renamed **"Research Tracker"** (personal site, not a "digest").
- Homepage: compact **category tile filter** (client-side), latest run only.
- **TFHE sub-sections** on FHE page: TFHE, FPGA implementations, TFHE-on-FPGA intersection, curated resources.
- **Bookmarks**: "To read" + "Saved" in localStorage; "My Research" area; right-panel lists; two tight top-bar icons by search box.
- **Summaries section**: publish summarize-anything HTML docs from `~/research-material/` automatically (auto-commit), each linking to source; same TFHE/FPGA filter tiles.
- Tags page = collapsible tile sections by domain; Categories page removed; sectioned sidebar nav (TOPICS / BROWSE / ABOUT).

**Standing constraints (non-negotiable):** No em dashes anywhere. No emojis on the site. Properly formatted **LaTeX equations** ("no more n^2 or m_1^x"). Code/pseudocode in code blocks.

**Admin:** GitHub PAT (`ghp_Qf8...`) was pasted in plaintext — rotate it.

## 2. Key Technical Concepts

- SUPERSEDED 2026-12-21 (the site is now the Vite app in `web/`, see section 9): **Jekyll + Chirpy v7.5.0**, deployed via **GitHub Actions** (`.github/workflows/pages-deploy.yml` includes htmlproofer "Test site"). No local Ruby/Jekyll; validate by pushing + polling the Actions run via GitHub API.
- **Headless automation:** `claude -p --dangerously-skip-permissions` via local **cron** on WSL (systemd active).
- **Git auth:** `credential.helper store` → `~/.git-credentials`; classic PAT with **`repo` + `workflow`** scopes (`~/.gh_pat`).
- SUPERSEDED 2026-12-21: Chirpy customized via forked includes/layouts (override theme files by same name).
- **localStorage** features: bookmark lists (key `rt_lists` with `saved`/`toread`), tag filtering, modal popups.
- **summarize-anything skill:** `python3 -m scripts.cli {probe|detect|parse-pdf|build-html}` from `/home/nik/.claude/skills/summarize-anything`; outputs `summary.html`, `content.json`, `assets/`, `source.pdf` under `~/research-material/<category>/<slug>-<date>/`. `content.json`: `title, source_type, level, verified, tags, sections[]` (section = `heading, body_html, figures[]`).
- **MathJax 3** (jsdelivr CDN) injected at publish time for LaTeX.
- SUPERSEDED 2026-12-21 (replaced by `npm run check-links`): **htmlproofer** flags: `--disable-external --ignore-files "/summaries/"`; `<a>` without `href` = "missing reference" (keep `href="#"`).
- **IACR ePrint blocks bots** (Cloudflare 403); fetch PDFs via Wayback `web.archive.org/.../id_/...` or open-access mirrors (Springer, Semantic Scholar).
- **python3 only** (no `python` alias); PyMuPDF (`fitz`) + Pillow installed.

SUPERSEDED 2026-12-21 (no Chirpy compression any more): **CRITICAL BUG:** Chirpy HTML compression collapses inline `<script>` to one line, so `//` line comments swallow the rest. **Never use `//` line comments in inline scripts** (use `/* */`). Static files under `summaries/` have no front matter and are NOT minified.

## 3. Files and Resources

**Repo / hosting**
- Repo `MaddNik/research-digest` (public). Working dir `/home/nik/research-digest`. Live: https://maddnik.github.io/research-digest/ (baseurl `/research-digest`).
- SUPERSEDED 2026-12-21 (file deleted; nothing outside Chirpy read it): `_config.yml`: title "Research Tracker", `avatar: /assets/img/logo.png`, `exclude` includes `automation/`.
- SUPERSEDED 2026-12-21 (now Node 24, see section 9): `.github/workflows/pages-deploy.yml`: build + htmlproofer (`--ignore-files "/summaries/"`) + deploy.

SUPERSEDED 2026-12-21 (deleted, pages are in `web/src/pages/`): **Layouts (`_layouts/`)**: `home.html`, `topic.html`, `fhe.html`, `conferences.html`, `tags.html`, `summaries.html`, `my-research.html`, `page.html` (prefers `page.heading`), `paper.html`, `default.html`.

SUPERSEDED 2026-12-21 (deleted, shared UI is in `web/src/components/`): **Includes (`_includes/`)**: `paper-cards.html`, `paper-modal.html` (shared style + modal JS), `resource-cards.html`, `recommended-papers.html`, `conferences-panel.html`, `research-panel.html`, `sidebar.html` (sectioned nav via `group:`), `topbar.html` (tight To-read/Saved icons), `bookmarks-js.html`.

**Data (`_data/`)**: `topics.yml` (category order + full names), `conferences.yml`, `tfhe_resources.yml` (TFHE-on-FPGA = entries tagged both `tfhe`+`fhe-fpga`: MATCHA arXiv 2202.08814, FPT 2211.13696, parameterizable TFHE processor 2510.23483), `summaries.yml` (generated manifest, 16 summaries: slug/title/url/date/pub/source_type/source_url/pdf/tags).

**Automation (`automation/`)**: `run-weekly.sh` + `local-run-prompt.md`; `run-conferences.sh` + `conferences-prompt.md`; `publish-summaries.py` (walks `~/research-material`, copies summaries to `summaries/<slug>/`, parses source URL + date, builds manifest, post-processes each `index.html` via `inject()`: sticky back-bar, "Full text" link, figure lightbox, "Figure N" labels, MathJax); `sync-summaries.sh` (publisher + git push, wired as global Stop hook in `~/.claude/settings.json`).

SUPERSEDED 2026-12-21 (deleted, routes are in `web/src/routes.ts`): **Tabs (`_tabs/`)**: photonics, pqc, fhe, cryptography, hardware-security (TOPICS); conferences, summaries, tags, archives (BROWSE); about (ABOUT). Categories removed from nav (non-nav `categories.md` kept for breadcrumbs).

**Other**: `assets/img/logo.png` (namemc Minecraft face); `~/research-material/` 16 summary dirs across `tfhe-foundations`, `tfhe-fpga-accelerators`, `fhe-fpga-accelerators`, `fhe-surveys`, `boolean-fhe-tfhe-rtl` (all retain `source.pdf`). Memory: `research-digest-automation.md`, `no-emdashes.md`.

**Cron:** `0 12 * * 5 run-weekly.sh` (papers, Fri noon); `13 9 1 * * run-conferences.sh` (conferences, 1st of month).

## 4. Decisions and Conventions

- One post per paper (topic = Chirpy category; tags = keywords). Modal popups for long summaries; newest-first home grouped/filtered by category.
- Cards show a topic chip (transparent bg, thin border), muted short summary, explicit `--heading-color` titles (because `#post-list` scope was removed to avoid duplicate IDs).
- Local cron over cloud (cloud routine needs `environment_id`/Claude GitHub app the assistant can't provision). Cloud (Option A: GitHub Actions + `CLAUDE_CODE_OAUTH_TOKEN` from `claude setup-token`) explored, not implemented.
- Summaries: source PDFs not committed when source URL parsed; em dashes stripped; tags carried to manifest; algorithms/pseudocode verbatim in `<pre><code>`.
- Auto-publish via global Stop hook. Validate every change by pushing + polling the Actions run.

## 5. Errors and Fixes

- Push rejected (no `workflow` scope) → user added scope.
- Pages build failed at "Setup Pages" → enabled via API `POST /pages {"build_type":"workflow"}`.
- htmlproofer "'a' missing reference" → restored `href="#"` on modal link.
- Breadcrumbs after removing Categories tab → kept non-nav `categories.md`.
- FHE filter dead → `//` comment swallowed in minified inline script; removed. (No-`//` rule.)
- ePrint 403 (GSW/FHEW, no Wayback) → fetched from Springer open-access / content mirror.
- Low-contrast titles → set `--heading-color`. Dark-mode white card box → set `--card-bg`. " | Research Tracker" tab title → renamed home layout to `home`. Slow builds → extended poll windows.

## 6. Current State (working & live)

- Live, auto-deploying on push; both cron jobs installed.
- Homepage category tile filter; 5 topic pages; conferences by continent; collapsible Tags page; sectioned sidebar; Categories removed.
- Personal lists (To-read + Saved) in localStorage, top-bar icons, right panel, My Research page.
- FHE sub-filter (TFHE / FPGA implementations / TFHE-on-FPGA) + curated resources.
- **16 summaries published**, each its own page with figures + algorithms, filterable by tag, modal popup. Auto-publish Stop hook works.

## 7. Most Recent Work & Pending  (== the current task)

Last user prompt: information still cut off from pre-existing summaries, plus:
1. **Equation preview/popover** wherever an equation is referenced inline in a summary (like the figure hover-preview, but for equations).
2. Fix meta line `"PDF (text-layer), arXiv:2202.08814 · full view"`: **"full view"** hyperlinks to the article in a **new tab**; replace **"PDF (text-layer…)"** with the **publisher**.
3. Add a **"Concepts" tag/section** for supporting knowledge (NTT, multiplication-less integer FFT/iFFT) and seed more supporting concepts.
4. **Equations recreated properly** (LaTeX) — non-negotiable.
5. **Code/pseudocode in code blocks**.

**WIP at break (uncommitted):** editing `automation/publish-summaries.py` (equation-preview CSS/JS in `ENHANCE_HEAD`/`ENHANCE_TAIL`, MathJax `pageReady` hook, computed `publisher` + `meta_line` in manifest) and `_layouts/summaries.html` (card meta uses publisher line, "Full view" → source in new tab, added "Concepts" filter tile). Python parses OK.

**Pending (regenerate-all approved earlier):** regenerate all 16 summaries with generous figure crops (no cut labels/captions), sequential `assets/figN.png` referenced as "Figure N", LaTeX equations, pseudocode in `<pre><code>`, publisher info; preserve each `content.json` title/tags/source_type. (1 done: `mk-tfhe-multi-key-2026-06-24`.) Add Concepts tag + seed supporting-concept summaries. Then run `publish-summaries.py`, commit all, push, poll build, verify.

**Remaining 15 slugs:** tfhe-fast-fhe-over-torus, gsw-he-from-lwe, fhew-bootstrapping-under-a-second, first-tfhe-faster-bootstrapping, wop-pbs-larger-precision, pbs-dnn-inference, lmkcdey-fhew-small-eval-keys, tfhe-parameter-optimization, heax-architecture-encrypted-data, fab-fpga-accelerator-bootstrappable-fhe, sok-fhe-accelerators, matcha-accelerator-fhe-over-torus, fpt-fixed-point-accelerator-torus-fhe, parameterizable-tfhe-processor, strix-tfhe-accelerator.

**Outstanding:** rotate the exposed GitHub PAT.

## 8. Update 2026-07-24 — Status Check

All of section 7's pending work is done. Verified against the live repo:

- **Working tree clean**, up to date with `origin/main`. No WIP left in
  `publish-summaries.py` or `_layouts/summaries.html`.
- **All 15 "remaining" slugs regenerated** and published (generous figure
  crops, LaTeX equations, pseudocode in code blocks, publisher meta line).
  `_data/summaries.yml` now has **27 entries** (up from 16), including new
  concept primers not in the original plan: `transforms-and-polynomial-multiplication`,
  `fhe-building-blocks-lwe-rlwe-glwe`, `bootstrapping-internals-pbs-blind-rotation`,
  `hardware-patterns-for-fhe-acceleration`, `tfhe-deep-dive-part-4-programmable-bootstrapping`,
  `conjugate-pair-fft-vs-cooley-tukey`.
- **Concepts tag/section shipped** — 6 summaries carry a `concepts` tag,
  satisfying item 3 from section 7.
- **Latest deploy:** `Build and Deploy` succeeded for commit
  "Add conjugate-pair FFT vs Cooley-Tukey concept primer" (2026-07-14).
  No new publish commits since then as of 2026-07-24 — the daily "Sync
  check" Action has run and passed every day in between, so this reads as
  "no new material surfaced" rather than a broken pipeline, but worth
  eyeballing if it stretches much longer.
- **Automation grew beyond the two original cron jobs.** Current crontab:
  - `0 12 * * 5 run-weekly.sh` — weekly papers (Fri noon), as before.
  - `13 9 1 * * run-conferences.sh` — monthly conferences, as before.
  - `poll-and-summarize.sh` — new deep-summary poller, usage-gated (skips
    if API usage >=95%), running weekday 17:30-17:55 in 5-min slots, plus
    every 30 min during evenings (18:00-23:30 daily) and all day on
    weekends.
- **Still outstanding / unverified:** whether the exposed GitHub PAT from
  section 1 was ever rotated. Not confirmed in this check (reading
  `~/.gh_pat` / `~/.git-credentials` is blocked by the sandbox's auto-mode
  classifier) — needs a direct answer from the user or a manual check.

## 10. Content jobs (since 2026-12-22)

One workflow, `.github/workflows/weekly-digest.yml`, runs `automation/run.py` on
the Claude subscription (repository secret `CLAUDE_CODE_OAUTH_TOKEN`, made with
`claude setup-token`, valid one year). No local machine is involved.

- **weekly** (Friday 11:00 UTC; Saturday when Friday's run is missing; the site's
  Force update link): `feeds.py` reads the arXiv API and the ePrint OAI feed since
  the last run, the model picks papers and writes one JSON file each, `weekly.py`
  turns them into posts. Title, authors, link and date come from the feed. A run cut
  short publishes the papers it finished.
- **conferences** (1st of the month): the model edits a copy of
  `_data/conferences.yml` with web access; a list that drops more than 3 upcoming
  events is refused.
- **summary** (issue labelled `summary-request`, opened by the repository owner):
  `summaries.py` extracts text and embedded figures from the PDF, the model writes
  `content.json`, the script publishes `summaries/<slug>/`.
- `agent.py` runs `claude -p --safe-mode` without a shell; the model can write only
  in `automation/work/`. The CLI version is pinned in the workflow, because a later
  one may stop reading the subscription token by default.
- Every job builds the site data before it commits. A failed job opens or comments
  on the `automation-health` issue.
- Try a job without publishing: `python automation/run.py weekly --no-push`.
  Tests: `python -m unittest discover -s automation/tests`.
- `_data/tag_aliases.yml` merges keyword variants when the site is built. `pick` in a
  post's front matter puts it under Start here.

## 9. Front end (since 2026-12-21)

The site is a static Vite + Preact + TypeScript app in `web/`, built by
GitHub Actions and served by GitHub Pages under `/research-digest/`. The
content jobs (section 10) write `_posts/`, `_data/` and `summaries/`, and the build
only reads them.

- **Stack:** Vite 8, Preact 11, TypeScript, no router library. Fonts Sora
  and DM Mono (`@fontsource`), icons from Material Symbols Outlined weight 300
  (`@material-symbols/svg-300`). Tests with Vitest + jsdom (`web/test/`) and
  a Playwright render check (`web/e2e/`, runs the installed Edge).
- **Pages and code:** `web/src/routes.ts` (routes, rail, small path router),
  `web/src/App.tsx` (shell and the one paper panel), `web/src/pages/` (one
  file per page), `web/src/components/` (rail, header, list section, paper
  panel, charts), `web/src/lib/` (list engine, URL state, `rt_lists`
  bookmarks, dates, tokens), `web/src/styles/`.
- **Data:** `npm run build-data` (`web/scripts/build-data.ts`) reads
  `_posts/`, `_data/` and `summaries/` and writes `web/public/data/`:
  `index.json` (posts, runs, tags, conferences, tools, summaries),
  `bodies/<run-date>.json` (write-ups per run) and `summaries/<slug>.json`
  (deep summary sections with MathJax rendered at build time). A post with
  missing `tags`, `byline` or `description`, or a category outside the five
  fields, stops the build with an error naming the file, so a bad post never
  replaces the live site.
- **Static output:** `npm run build-routes` (`web/scripts/build-routes.ts`)
  writes one HTML shell per route, a reader page per deep summary (with its
  figures), redirect stubs for every old Chirpy URL (`/posts/<slug>/`,
  `/tags/<tag>/`, `/categories/<field>/`, `/page<N>/`), `feed.xml` (Atom),
  `sitemap.xml`, `404.html`, and copies `vault/`. `web/public/sw.min.js`
  sits at the old Chirpy service worker path: it empties the caches,
  unregisters itself and reloads the page once.
- **Commands (in `web/`):** `npm ci`; `npm run dev` (dev server);
  `npm test` (Vitest); `npm run build` (= `build-data`, `vite build`,
  `build-routes`; output `web/dist`); `npm run check-links` (internal links in
  `web/dist`); `npm run e2e` after a build (starts `vite preview` itself; render check at 1440 and
  390 px, screenshots to the project's `reports/screens/`).
- **Deploy:** `.github/workflows/pages-deploy.yml` runs on push to main, after
  a successful "Weekly digest" run, and on manual dispatch: checkout, Node 24
  with the npm cache keyed on `web/package-lock.json`, `npm ci`, `npm test`,
  `npm run build`, `npm run check-links`, upload `web/dist`, deploy-pages. No
  Ruby, Jekyll or htmlproofer.
