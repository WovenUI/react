import { useEffect, useLayoutEffect, type ComponentType } from 'react';
import { Route, Routes, useLocation, useNavigate, useParams } from 'react-router';
import { WovenProvider } from '@wovenui/react/components/woven-provider';
import { SiteHeader } from './components/site/header';
import { DocsLayout } from './components/site/docs-layout';
import { PAGES, docsPath } from './nav';
import Landing from './pages/landing';
import Record from './pages/recipes/record';

// A page component per docs route, named after its file (pages/button.tsx is /docs/button).
const pages = Object.fromEntries(
  Object.entries(import.meta.glob<{ default: ComponentType }>('./pages/*.tsx', { eager: true }))
    .map(([path, module]) => [path.slice('./pages/'.length, -'.tsx'.length), module.default] as const)
    .filter(([name]) => name !== 'landing'),
);

// A new page opens at the top, or at its URL hash; a search-only change keeps the scroll.
function ScrollOnNavigate() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    const id = decodeURIComponent(hash.slice(1));
    const target = id && document.getElementById(id);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

// Catch-all: a docs page under its old URL moves to /docs/; anything else goes to the docs overview.
// The move runs in an effect, so the prerendered 404 page renders the shell without it.
function Legacy() {
  const navigate = useNavigate();
  const path = (useParams()['*'] ?? '').replace(/\/+$/, '');
  const known = path && !path.startsWith('docs/') && path in pages;
  const target = known ? docsPath(path) : docsPath('');
  useEffect(() => {
    navigate(target, { replace: true });
  }, [navigate, target]);
  return null;
}

export function App() {
  const Overview = pages.index!;
  const Recipes = pages.recipes!;

  return (
    <WovenProvider>
      <a className="lp-skip" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <ScrollOnNavigate />
      <Routes>
        <Route index element={<Landing />} />
        <Route path="docs" element={<DocsLayout />}>
          <Route index element={<Overview />} />
          <Route path="recipes" element={<Recipes />}>
            <Route path=":record" element={<Record />} />
          </Route>
          {PAGES.filter(({ path }) => path && path !== 'recipes').map(({ path }) => {
            const Page = pages[path]!;
            return <Route key={path} path={path} element={<Page />} />;
          })}
        </Route>
        <Route path="*" element={<Legacy />} />
      </Routes>
    </WovenProvider>
  );
}
