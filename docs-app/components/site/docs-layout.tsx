import type { MouseEvent } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { NAV_SECTIONS, PAGES, docsPath } from '../../nav';
import { DocsFooter } from './docs-footer';

// Below the wide breakpoint the page list is a disclosure; a chosen page folds it again.
const closeNav = (event: MouseEvent<HTMLAnchorElement>) => {
  const nav = event.currentTarget.closest('details.docs-nav');
  if (nav instanceof HTMLDetailsElement) nav.open = false;
};

// Docs shell: the sidebar groups, the current page and its previous and next pages.
export function DocsLayout() {
  const { pathname } = useLocation();
  const current = pathname.replace(/^\/docs\/?/, '').replace(/\/+$/, '');
  const isCurrent = (path: string) => current === path || (path !== '' && current.startsWith(`${path}/`));
  const pageIndex = PAGES.findIndex(({ path }) => isCurrent(path));
  const previous = pageIndex > 0 ? PAGES[pageIndex - 1] : null;
  const next = pageIndex >= 0 && pageIndex < PAGES.length - 1 ? PAGES[pageIndex + 1] : null;

  return (
    <div className="docs-layout">
      <nav className="docs-sidebar sidebar-content" aria-label="Pages">
        <details className="docs-nav">
          <summary className="docs-nav__toggle">Pages</summary>
          <ul className="docs-nav__groups">
            {NAV_SECTIONS.map((group) => (
              <li key={group.label}>
                <details open>
                  <summary className="docs-nav__heading">
                    <span>{group.label}</span>
                    <svg className="caret" aria-hidden="true" viewBox="0 0 24 24"></svg>
                  </summary>
                  <ul className="docs-nav__list">
                    {group.items.map((entry) => (
                      <li key={entry.path}>
                        <Link
                          to={docsPath(entry.path)}
                          className="docs-nav__link"
                          aria-current={isCurrent(entry.path) ? 'page' : undefined}
                          data-test-woven-nav={entry.path || 'index'}
                          onClick={closeNav}
                        >
                          {entry.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </details>
      </nav>

      <div className="docs-main">
        <main id="main" className="woven-page">
          <Outlet />
        </main>
        <DocsFooter previous={previous} next={next} />
      </div>
    </div>
  );
}
