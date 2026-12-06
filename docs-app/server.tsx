import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './app';
import { PageHeadContext, type PageHead } from './components/docs/page';
import { PAGES, docsPath } from './nav';

// Server entry of the prerender (scripts/prerender.mjs): the app at one URL, as HTML, with the head its page reported.
export const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

// Every prerendered page: the landing page, then the docs pages in sidebar order. slug names its share image.
export const routes = [
  { path: '/', slug: 'home' },
  ...PAGES.map(({ path }) => ({ path: docsPath(path), slug: path || 'docs' })),
];

// Any path no route claims renders the catch-all, which moves the visitor on after hydration.
export const notFoundPath = '/404/';

export function render(path: string) {
  const head: PageHead = {};
  const html = renderToString(
    <StrictMode>
      <StaticRouter basename={basename} location={`${basename}${path}`}>
        <PageHeadContext.Provider value={head}>
          <App />
        </PageHeadContext.Provider>
      </StaticRouter>
    </StrictMode>,
  );
  return { html, head };
}
