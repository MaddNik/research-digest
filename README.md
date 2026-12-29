# Research Tracker

A personal site that follows new research in photonics, post-quantum cryptography, homomorphic encryption, cryptography and hardware security, and the conferences where it is presented.

**Open it: [maddnik.github.io/research-digest](https://maddnik.github.io/research-digest/)**

![Home page: this week's run, the papers per field and the next conferences](docs/img/home.png)

## Contents

- [What it does](#what-it-does)
- [Using it](#using-it)
- [How it is updated](#how-it-is-updated)
- [Setup](#setup)
- [If something goes wrong](#if-something-goes-wrong)
- [Repository layout](#repository-layout)
- [For developers](#for-developers)

## What it does

- **Papers:** every Friday, new papers from arXiv and IACR ePrint are chosen, summarised and sorted into the five fields. The papers worth reading first are listed under Start here.
- **Conferences:** a calendar of semiconductor, photonics and cryptography events with their paper deadlines, refreshed every month.
- **Deep summaries:** a long, structured write-up of a single paper, made on request. It opens with a one-minute briefing and a short story in pictures.
- **Analytics:** which keywords are rising, what each run covered and where the papers come from.
- **Your lists:** bookmarks, a reading list and read marks, kept in your browser.

Summaries are written by Claude and can contain errors. Weekly summaries use only the abstract. Read the linked source before you cite or build on a result.

## Using it

| Page | What it is for |
|---|---|
| Home | this week's papers, the picks to start with, and the next conferences |
| Photonics, PQC, FHE, Cryptography, Hardware security | every paper of one field, with its keyword trends |
| Analytics | keyword trends, papers per run and field, sources |
| Conferences | the next deadlines, a calendar and the full event list |
| Deep summaries | long write-ups, by area |
| Tools | open source frameworks and libraries for the five fields |
| Tags, Archive, Search | find a paper by keyword, date or text |
| My research (Saved in the menu) | your bookmarks and reading list |

### Papers

Click a title to open the paper. The panel has a short summary, the full write-up and a link to the source. **Bookmark** and **To read** put the paper on your lists.

![A paper panel with its summary and actions](docs/img/paper.png)

### Finding things

Every list has the same controls: search, sort, group, dates and filters. The number beside a filter is how many entries you get if you pick it. Click a picked filter again to remove it, or use **Clear filters**. The address bar keeps your choices, so you can bookmark or share a filtered list.

### Conferences

Click an event name under **Next deadlines** to jump to it in the list, or an entry in the calendar to open its details. **Add to calendar** downloads the event for your own calendar.

![Conferences: filters and the calendar](docs/img/conferences.png)

### Deep summaries

Open a paper and choose **Generate deep summary**. This opens a filled-in GitHub issue; submit it, and the issue closes with a link when the summary is ready. Requests run only when the repository owner opens the issue, and only for arXiv and ePrint papers.

A deep summary starts with the result in one sentence, the key numbers and what to read with care. The story follows in a few chapters with a picture each. Click **Full text** under a chapter to read its part of the summary right there, or **Open all full text** at the top to read everything.

![A deep summary: result, briefing and story](docs/img/summary.png)

### Analytics

![Analytics: keyword trends and sources](docs/img/analytics.png)

### On a phone

The menu sits at the bottom, and dates and filters open from the **Filters** button.

<p>
  <img src="docs/img/phone-home.png" width="250" alt="Home on a phone" />
  <img src="docs/img/phone-topics.png" width="250" alt="The Topics menu on a phone" />
  <img src="docs/img/phone-conferences.png" width="250" alt="Conferences on a phone" />
</p>

Your lists stay in one browser. To carry them over, use **Copy link for another device** on My research and open the link there.

## How it is updated

Everything runs in GitHub Actions on a Claude subscription, so no computer has to be on.

![Three updates: weekly papers, monthly conferences and deep summaries on request](docs/img/updates.png)

| Update | When | By hand |
|---|---|---|
| Papers | Friday 11:00 UTC; Saturday 11:00 UTC if Friday's run is missing | **Force update** on the home page, then **Run workflow** |
| Conferences | 1st of the month, 09:00 UTC | the same page, with the job set to `conferences` |
| Deep summary | when a request is opened | open an issue with the Deep summary request form |

- Title, authors, link and date come from arXiv or ePrint, not from the model.
- A run that stops early still publishes the papers it finished, and the next run starts where the last one ended.
- The site data must build before anything is committed. The site is then rebuilt, tested and published.

## Setup

The updates need one repository secret, `CLAUDE_CODE_OAUTH_TOKEN`. It lasts one year.

1. Run `claude setup-token` and sign in with the Claude account that pays for the updates.
2. Run `gh secret set CLAUDE_CODE_OAUTH_TOKEN -R MaddNik/research-digest` and paste the token when asked.

## If something goes wrong

| Problem | What to do |
|---|---|
| Home says a run is missing | Open the [Actions page](https://github.com/MaddNik/research-digest/actions) and read the last Weekly digest run. |
| An update failed | The reason is in the open issue labelled `automation-health`. |
| Every update fails at sign-in | The token has expired or was revoked. Repeat [Setup](#setup). |
| An update stops at a usage limit | Wait until the limit resets, then use **Force update**. |
| A deep summary was declined | The issue says why, for example a site that refuses the PDF download. |
| The site looks old after an update | Reload the page once or twice. |

## Repository layout

    _posts/        one file per paper
    _data/         conferences, tools, deep summary list, topics, tag names and tag merges
    summaries/     one folder per deep summary: the text, its story and its figures
    vault/         encrypted documents, copied into the site as they are
    automation/    the updates: run.py starts them, prompts/ holds the instructions for the model
    web/           the site: Vite, Preact and TypeScript
      src/           pages/, components/, lib/, styles/
      scripts/       build-data, build-routes, check-links, readme-images
      test/ e2e/     unit and page tests, browser checks
    docs/          the pictures of this page
    .github/       the workflows and the summary request form

## For developers

Needs Node 24, and Python 3.12 for the updates.

```
cd web
npm ci
npm run dev             # development server
npm test                # unit and page tests
npm run build           # the site, in web/dist
npm run check-links     # internal links of the built site
npm run e2e             # browser checks at 1440 and 390 px; uses the installed Edge
npm run readme-images   # the pictures of this page, from the built site
```

**Updates.** From the repository root:

```
python -m unittest discover -s automation/tests
python automation/run.py weekly --no-push    # a trial run that commits nothing; uses your Claude plan
```

**Build.** `build-data.ts` turns the posts, data files and deep summaries into JSON and stops at a post with a missing field or an unknown category, naming the file. A deep summary's `story.json` holds its briefing and chapters; the build checks it against the summary (every number must be in the text, every section under one chapter) and stops when it fails. Check one by hand with `npm run story -- check <slug>`, or have the missing ones written with `python automation/run.py stories`. `build-routes.ts` writes a page per route and deep summary, redirects for the old addresses, the feed and the sitemap.

**Post options.** `pick: "<why it matters>"` in a post lists it under Start here. `_data/tag_aliases.yml` merges spellings of the same keyword.

**Workflows.** `weekly-digest.yml` runs the updates, `pages-deploy.yml` tests and publishes the site after every push to `main` and every update, and `sync-check.yml` checks once a day that the deep summary list matches its pages.
