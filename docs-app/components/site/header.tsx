import { useEffect, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router';
import logo from '../../../../../landing/src/assets/logo.svg';
import { kits } from '../../../../../landing/src/components/site/kits';
import { SiteIcon } from './icon';

// The main site's header (landing/src/components/site/SiteHeader.astro) with its class names, so _site.scss styles it.
// The theme toggle shares the site's storage key; the direction switch is the docs' own.
const SECTIONS = [
  { href: '/core/', label: 'Docs' },
  { href: '/playground/', label: 'Playground' },
  { href: '/vs/', label: 'Comparisons' },
  { href: '/components/', label: 'UI components', current: 'page' as const, kits: true },
  { href: '/guides/', label: 'Guides' },
];

// This docs site's kit, marked in the menu and named after the wordmark.
const KIT_HREF = '/react/';
const KITS = kits.map((kit) => ({ ...kit, current: kit.href === KIT_HREF ? ('page' as const) : undefined }));
const CURRENT_KIT = KITS.find((kit) => kit.current);

// Theme and direction live on the html element. The prerender has no document: it renders the light, left to right
// header, hydration starts from the same snapshot, and the html attributes take over after it.
let darkQuery: MediaQueryList | undefined;
const systemDark = () => (darkQuery ??= matchMedia('(prefers-color-scheme: dark)'));
const currentTheme = () => document.documentElement.dataset.theme || (systemDark().matches ? 'dark' : 'light');
const currentDir = () => document.documentElement.dir || 'ltr';
const serverTheme = () => 'light';
const serverDir = () => 'ltr';

function watchRoot(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'dir'] });
  return () => observer.disconnect();
}

export function SiteHeader() {
  const { pathname } = useLocation();
  const theme = useSyncExternalStore(watchRoot, currentTheme, serverTheme);
  const dir = useSyncExternalStore(watchRoot, currentDir, serverDir);

  useEffect(() => {
    const root = document.documentElement;
    const media = systemDark();
    const followSystem = () => {
      let stored = null;
      try {
        stored = localStorage.getItem('starlight-theme');
      } catch {
        // Storage blocked: follow the system only.
      }
      if (stored !== 'light' && stored !== 'dark') root.dataset.theme = media.matches ? 'dark' : 'light';
    };
    media.addEventListener('change', followSystem);
    return () => media.removeEventListener('change', followSystem);
  }, []);

  const toggleTheme = () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('starlight-theme', next);
    } catch {
      // Storage blocked: the choice lasts for this page only.
    }
  };

  const isRtl = dir === 'rtl';
  const toggleDir = () => {
    document.documentElement.dir = isRtl ? 'ltr' : 'rtl';
  };

  // The docs header spans the window, as the Starlight header of the wovenui.com docs does.
  const inDocs = pathname === '/docs' || pathname.startsWith('/docs/');

  return (
    <header className={`site-header ${inDocs ? 'site-header--docs' : ''}`}>
      <div className="site-container site-header__inner">
        <a className="site-wordmark flex x-center gap-2" href="/">
          <img src={logo} alt="WovenUI Logo" width="28" height="28" />
          <span className="site-wordmark__text">
            WovenUI <span className="site-wordmark__suffix">{CURRENT_KIT?.label}</span>
          </span>
        </a>
        <nav className="site-nav" aria-label="Main">
          {SECTIONS.map((item) =>
            item.kits ? (
              <KitsMenu key={item.href} label={item.label} current={item.current} />
            ) : (
              <a
                key={item.href}
                className="site-nav__link site-nav__section"
                href={item.href}
                aria-current={item.current}
              >
                {item.label}
              </a>
            ),
          )}
          <a className="wu-btn quiet icon" href="https://github.com/WovenUI/react" aria-label="GitHub">
            <SiteIcon name="github-logo" />
          </a>
          <button
            className="wu-btn quiet icon site-dir-toggle"
            type="button"
            aria-label={isRtl ? 'Switch to left to right' : 'Switch to right to left'}
            aria-pressed={isRtl}
            data-test-docs-dir=""
            onClick={toggleDir}
          >
            {isRtl ? 'LTR' : 'RTL'}
          </button>
          <button
            className="wu-btn quiet icon site-theme-toggle"
            type="button"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            data-theme-toggle=""
            onClick={toggleTheme}
          >
            <SiteIcon name="moon" className="site-theme-toggle__moon" />
            <SiteIcon name="sun" className="site-theme-toggle__sun" />
          </button>
          <button
            className="wu-btn quiet icon site-header__menu-button"
            type="button"
            aria-label="Menu"
            popoverTarget="site-menu"
          >
            <svg className="site-icon" viewBox="0 0 256 256" width="1em" height="1em" aria-hidden="true">
              <path
                d="M222,128a6,6,0,0,1-6,6H40a6,6,0,0,1,0-12H216A6,6,0,0,1,222,128ZM40,70H216a6,6,0,0,0,0-12H40a6,6,0,0,0,0,12ZM216,186H40a6,6,0,0,0,0,12H216a6,6,0,0,0,0-12Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </nav>
        <nav className="wu-dropdown inline-end site-menu" id="site-menu" popover="auto" aria-label="Menu">
          {SECTIONS.map((item) =>
            item.kits ? (
              <div key={item.href} className="site-menu__group" role="group" aria-labelledby="site-menu-kits">
                <span className="site-menu__heading" id="site-menu-kits">
                  {item.label}
                </span>
                <KitLinks />
              </div>
            ) : (
              <a key={item.href} className="wu-dropdown-item" href={item.href} aria-current={item.current}>
                {item.label}
              </a>
            ),
          )}
        </nav>
      </div>
    </header>
  );
}

function KitsMenu({ label, current }: { label: string; current?: 'page' }) {
  return (
    <>
      <button
        className="site-nav__link site-nav__section site-nav__kits"
        type="button"
        popoverTarget="site-kits"
        aria-current={current}
      >
        {label}
        <SiteIcon name="caret-down" className="site-nav__caret" />
      </button>
      <nav className="wu-dropdown site-kits" id="site-kits" popover="auto" aria-label={label}>
        <KitLinks />
      </nav>
    </>
  );
}

function KitLinks() {
  return KITS.map((kit) => (
    <a key={kit.href} className="wu-dropdown-item site-kits__item" href={kit.href} aria-current={kit.current}>
      <span className="site-kits__label">{kit.label}</span>
      <span className="site-kits__description">{kit.description}</span>
    </a>
  ));
}
