import type { ComponentType } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { PaperPanel, usePaperParam } from './components/PaperPanel';
import { Rail } from './components/Rail';
import { PageHeader } from './components/PageHeader';
import { SITE_TITLE, docTitle, href, legacyPostTarget, matchRoute, onLinkClick, redirect, useLocation } from './routes';
import { useSiteIndex } from './lib/data';
import { PAGE_ACCENT, type PageKey } from './lib/tokens';
import { todayIso } from './lib/dates';
import { TodayContext } from './lib/today';
import type { PageProps } from './pages/common';
import { About } from './pages/About';
import { Analytics } from './pages/Analytics';
import { Archive } from './pages/Archive';
import { Conferences } from './pages/Conferences';
import { Fhe } from './pages/Fhe';
import { Home } from './pages/Home';
import { MyResearch } from './pages/MyResearch';
import { Reader } from './pages/Reader';
import { Search } from './pages/Search';
import { Summaries } from './pages/Summaries';
import { Tags } from './pages/Tags';
import { Tools } from './pages/Tools';
import { Topic } from './pages/Topic';
import './styles/shell.css';

/** Page bodies by route. */
const PAGES: Partial<Record<PageKey, ComponentType<PageProps>>> = {
  home: Home,
  stats: Analytics,
  Photonics: (p) => <Topic {...p} field="Photonics" />,
  PQC: (p) => <Topic {...p} field="PQC" />,
  FHE: Fhe,
  Cryptography: (p) => <Topic {...p} field="Cryptography" />,
  'Hardware Security': (p) => <Topic {...p} field="Hardware Security" />,
  conf: Conferences,
  sum: Summaries,
  reader: Reader,
  tools: Tools,
  tags: Tags,
  archive: Archive,
  saved: MyResearch,
  search: Search,
  about: About,
};

/**
 * The frame every page sits in: rail plus main column, and the one paper panel of the app, opened by
 * `?paper=<slug>` from any page. Today is read from the browser once here and passed down; the site
 * index is fetched once and handed to the page, which is keyed by route so its list state re-reads the URL.
 */
export function App() {
  const [today] = useState(todayIso);
  const [paper, , closePaper] = usePaperParam();
  const { pathname } = useLocation();
  const { data, error } = useSiteIndex();
  const match = matchRoute(pathname);
  const route = match?.route ?? null;
  // An old /posts/<slug>/ without a stub reaches the app through 404.html: show Home with that paper.
  const legacy = route ? null : legacyPostTarget(pathname);
  useEffect(() => {
    if (legacy) redirect(legacy);
  }, [legacy]);
  const accent = route ? PAGE_ACCENT[route.page] : PAGE_ACCENT.home;
  const Page = route ? PAGES[route.page] : undefined;

  // The reader's tab carries the summary title from the index.
  const slug = match?.params.slug ?? '';
  const sumTitle = route?.page === 'reader' ? data?.sums.find((s) => s.slug === slug)?.title : undefined;
  useEffect(() => {
    document.title = sumTitle ? sumTitle + ' | ' + SITE_TITLE : docTitle(route);
  }, [route, sumTitle]);

  let body;
  if (legacy) {
    body = null;
  } else if (!route) {
    body = (
      <>
        <PageHeader kicker="NOT FOUND" h1a="Page not found" h1b="" lede="" side={[]} sideLabel="" accent={accent} />
        <p class="rt-lede">
          There is no page at this address. <a href={href('/')} onClick={onLinkClick}>Go to the home page</a>.
        </p>
      </>
    );
  } else if (Page && data) {
    body = (
      <div data-page-ready key={route.page + '/' + slug}>
        <Page data={data} params={match!.params} />
      </div>
    );
  } else {
    body = (
      <>
        <PageHeader kicker="" h1a={route.title} h1b="" lede="" side={[]} sideLabel="" accent={accent} />
        {Page && (
          <p class="rt-lede" role={error ? 'alert' : 'status'}>
            {error ? 'The site data could not be loaded (' + error + '). Reload the page to try again.' : 'Loading.'}
          </p>
        )}
      </>
    );
  }

  return (
    <TodayContext.Provider value={today}>
      <div class="rt-shell">
        <Rail active={route?.page ?? null} accent={accent} />
        <main class="rt-main">
          <div class="rt-col">{body}</div>
        </main>
        {paper && <PaperPanel slug={paper} onClose={closePaper} />}
      </div>
    </TodayContext.Provider>
  );
}
