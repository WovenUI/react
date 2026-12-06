import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
// Icon renders Phosphor font classes; the host app loads the font, as the README says.
import '@phosphor-icons/web/regular';
import './styles/app.scss';
import { App } from './app';

const container = document.getElementById('app')!;
const app = (
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// A prerendered page names its URL in data-route and hydrates there. Any other URL is served index.html by the
// server fallback (or the dev server's empty one), so its markup belongs to another page: render from scratch.
const slashed = (path: string) => path.replace(/\/*$/, '/');
const route = container.dataset.route;
if (route && slashed(route) === slashed(location.pathname)) {
  hydrateRoot(container, app);
} else {
  container.replaceChildren();
  createRoot(container).render(app);
}
