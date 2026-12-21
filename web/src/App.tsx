import { useEffect } from 'preact/hooks';
import { Rail } from './components/Rail';
import { PageHeader } from './components/PageHeader';
import { docTitle, href, matchRoute, onLinkClick, useLocation } from './routes';
import { PAGE_ACCENT } from './lib/tokens';
import './styles/shell.css';

/** The frame every page sits in: rail plus main column. Page bodies are placeholders until Task 9. */
export function App() {
  const { pathname } = useLocation();
  const match = matchRoute(pathname);
  const route = match?.route ?? null;
  const accent = route ? PAGE_ACCENT[route.page] : PAGE_ACCENT.home;

  useEffect(() => {
    document.title = docTitle(route);
  }, [route]);

  return (
    <div class="rt-shell">
      <Rail active={route?.page ?? null} accent={accent} />
      <main class="rt-main">
        <div class="rt-col">
          {route ? (
            <PageHeader kicker="" h1a={route.title} h1b="" lede="" side={[]} sideLabel="" accent={accent} />
          ) : (
            <>
              <PageHeader kicker="NOT FOUND" h1a="Page not found" h1b="" lede="" side={[]} sideLabel="" accent={accent} />
              <p class="rt-lede">
                There is no page at this address. <a href={href('/')} onClick={onLinkClick}>Go to the home page</a>.
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
