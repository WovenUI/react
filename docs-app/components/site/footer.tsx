import { version } from '../../../package.json';
import logo from '../../../../../landing/src/assets/logo.svg';
import { SiteIcon } from './icon';
import { footerLinks } from '../../../../../landing/src/components/site/footer-links';

// The main site's footer (landing/src/components/site/SiteFooter.astro) with its class names; the links are shared.
const { learn: LEARN, source: SOURCE } = footerLinks('React');

const year = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container site-footer__inner">
        <div>
          <a className="site-wordmark flex x-center gap-2" href="/">
            <img src={logo} alt="WovenUI Logo" width="28" height="28" />
            WovenUI
          </a>
          <p className="site-footer__line">
            The SCSS foundation for design systems. Readable classes, tokens for every theme, plain CSS out.
          </p>
        </div>
        <nav className="site-footer__nav" aria-label="Footer">
          <div>
            <h2 className="site-footer__title">Learn</h2>
            <ul className="site-footer__list">
              {LEARN.map((link) => (
                <li key={link.href}>
                  <a className="site-footer__link" href={link.href} aria-current={link.current}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="site-footer__title">Source</h2>
            <ul className="site-footer__list">
              {SOURCE.map((link) => (
                <li key={link.href}>
                  <a className="site-footer__link" href={link.href}>
                    <SiteIcon name={link.icon} />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
      <div className="site-container">
        <div className="site-footer__legal">
          <span>React {version}</span>
          <span>MIT license</span>
          <span>
            <a href="/privacy/">Privacy</a>
          </span>
          {/* The prerender's year can trail the visitor's by a few days at new year. */}
          <span suppressHydrationWarning>
            &copy; {year} <a href="https://aalasolutions.com">AALA IT Solutions</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
