import { useState } from 'react';
import { Link } from 'react-router';
import { Alert } from '@wovenui/react/components/alert';
import { Avatar } from '@wovenui/react/components/avatar';
import { Button } from '@wovenui/react/components/button';
import { Card } from '@wovenui/react/components/card';
import { List } from '@wovenui/react/components/list';
import { Progress } from '@wovenui/react/components/progress';
import { Segmented } from '@wovenui/react/components/segmented';
import { Stat } from '@wovenui/react/components/stat';
import { Tag } from '@wovenui/react/components/tag';
import { SiteIcon } from '../components/site/icon';
import { SiteFooter } from '../components/site/footer';
import { Listing } from '../components/docs/example';
import { usePageTitle } from '../components/docs/page';
import { NAV_SECTIONS, docsPath } from '../nav';
import Usage from '../examples/landing/usage';
import support from '../generated/support.json';

// Landing page at /react/, in the structure of the components landing at /components/.
const INSTALL = 'pnpm add @wovenui/react @wovenui/components @wovenui/core sass-embedded';
const TITLE = 'React components on WovenUI core';
const DESCRIPTION =
  'Typed React components that render the WovenUI CSS kit and own its state, with light, dark and high contrast themes and right to left layouts.';
const PAGE_COUNT = NAV_SECTIONS.reduce((sum, group) => sum + group.items.length, 0);

const PERIODS = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
];

export default function LandingPage() {
  usePageTitle(TITLE, { description: DESCRIPTION, heading: TITLE });
  const [period, setPeriod] = useState('monthly');
  const [copied, setCopied] = useState(false);

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the command stays selectable.
    }
  };

  return (
    <>
      <main id="main">
        <section className="kit-hero" aria-labelledby="kit-title">
          <div className="lp-container">
            <h1 className="kit-hero__title" id="kit-title">
              {TITLE}
            </h1>
            <p className="kit-hero__sub">
              React components that render the WovenUI CSS kit and own its state. Light, dark and high contrast come
              from core tokens, and every component mirrors in right to left. Tested on React {support.reactTested}.
            </p>
            <div className="kit-actions">
              <Link to={docsPath('')} className="wu-btn brand lg">
                Read the docs
              </Link>
              <a className="wu-btn lg" href="#components-title">
                Browse components
              </a>
              <span className="lp-cmd lp-cmd--lg">
                <code>{INSTALL}</code>
                <button
                  className="wu-btn quiet icon sm round lp-copy"
                  type="button"
                  aria-label="Copy install command"
                  data-copied={copied ? '' : undefined}
                  onClick={copyInstall}
                >
                  <SiteIcon name="copy" className="lp-copy__idle" />
                  <SiteIcon name="check" className="lp-copy__done" />
                </button>
              </span>
            </div>
          </div>

          <div className="kit-wide">
            <div
              className="kit-screen"
              role="region"
              aria-label="Sample team plan built only from WovenUI React components. Names and data are fictional."
            >
              <div className="kit-preview">
                <Card
                  header={
                    <>
                      <p className="wu-card-title">Team plan</p>
                      <Tag variant="success" text="Active" />
                    </>
                  }
                  body={
                    <>
                      <div className="grid cols-2 gap-4 mb-4">
                        <Stat label="Seats used" value="8 of 10" />
                        <Stat variant="success" label="Projects" value="24" delta="+3 this month" />
                      </div>
                      <List className="divided">
                        <li className="wu-list-item">
                          <Avatar initials="AL" alt="Ana Lopez" />
                          <div className="wu-list-body">
                            <p className="wu-list-title">Ana Lopez</p>
                            <p className="wu-list-text">ana@example.com</p>
                          </div>
                          <Tag variant="brand" text="Owner" />
                        </li>
                        <li className="wu-list-item">
                          <Avatar initials="BO" alt="Ben Okafor" />
                          <div className="wu-list-body">
                            <p className="wu-list-title">Ben Okafor</p>
                            <p className="wu-list-text">ben@example.com</p>
                          </div>
                          <Tag text="Editor" />
                        </li>
                      </List>
                    </>
                  }
                  footer={
                    <>
                      <Button size="sm" text="Manage seats" data-tooltip="Two seats left on this plan" />
                      <Button variant="brand" size="sm" text="Invite" />
                    </>
                  }
                />

                <div className="kit-side">
                  <Alert variant="warning" title="Warning" description="Two seats left on this plan." />
                  <Progress value={72} showText label="Storage 72%" />
                  <Segmented
                    options={PERIODS}
                    value={period}
                    onChange={(value) => setPeriod(value as string)}
                    aria-label="Billing period"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="kit-section" aria-labelledby="components-title">
          <div className="lp-container">
            <header className="kit-head">
              <h2 className="kit-h2" id="components-title">
                Browse by need
              </h2>
              <p className="kit-lead">
                {PAGE_COUNT} pages in {NAV_SECTIONS.length} groups. Each page shows every variant live, with the code to
                copy.
              </p>
            </header>
            <div className="kit-index">
              {NAV_SECTIONS.map((group) => (
                <div key={group.label}>
                  <h3 className="guide-group__title">
                    {group.label} <span className="kit-index__count">{group.items.length}</span>
                  </h3>
                  <ul className="kit-index__list">
                    {group.items.map((item) => (
                      <li key={item.path}>
                        <Link to={docsPath(item.path)} className="lp-link">
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="kit-section" aria-labelledby="native-title">
          <div className="lp-container">
            <header className="kit-head">
              <h2 className="kit-h2" id="native-title">
                What you get
              </h2>
              <p className="kit-lead">
                The CSS kit draws every component. The React layer adds state, keyboard behavior and the parts the kit
                leaves to an app.
              </p>
            </header>
            <ul className="kit-native">
              <li>
                React components that render the kit markup, with whitelisted variants, <code>...rest</code> last on the
                root and <code>data-test-wu-*</code> hooks for tests.
              </li>
              <li>
                <Link to={docsPath('internals')}>Four hosts and their services</Link> for toasts, menus, tooltips and
                dialogs, so everything that floats renders above the page.
              </li>
              <li>
                Parts the CSS kit does not ship: a <Link to={docsPath('tooltip')}>tooltip host</Link>, a{' '}
                <Link to={docsPath('table')}>data table</Link> and <Link to={docsPath('recipes')}>page recipes</Link>.
              </li>
              <li>
                Right to left at both layers: logical properties in the styles, reading-direction arrow keys in the
                components.
              </li>
            </ul>
          </div>
        </section>

        <section className="kit-section" aria-labelledby="install-title">
          <div className="lp-container">
            <header className="kit-head">
              <h2 className="kit-h2" id="install-title">
                Load it after core
              </h2>
              <p className="kit-lead">
                Core provides tokens and base styles once. The React styles add the kit and the React-only parts; import
                the stylesheet once from the app entry. WovenProvider wraps the app once and renders the four hosts, and
                components take props for variants.
              </p>
            </header>
            <div className="kit-pair">
              <div>
                <Listing example="index/styles" />
              </div>
              <div>
                <Listing example="index/application" />
              </div>
              <div>
                <Listing example="landing/usage" />
              </div>
              <div className="kit-result" role="group" aria-label="Rendered result">
                <span className="lp-code__label">Result</span>
                <div className="kit-result__demo">
                  <Usage />
                </div>
              </div>
            </div>
            <p className="kit-note">
              <Link to={docsPath('')} className="lp-link">
                Install guide
                <SiteIcon name="arrow-right" className="lp-link__icon" />
              </Link>
              <a className="lp-link" href="https://www.npmjs.com/package/@wovenui/react" rel="noopener">
                @wovenui/react on npm
                <SiteIcon name="arrow-right" className="lp-link__icon" />
              </a>
            </p>
          </div>
        </section>

        <section className="kit-section" aria-labelledby="packages-title">
          <div className="lp-container">
            <header className="kit-head">
              <h2 className="kit-h2" id="packages-title">
                The other packages
              </h2>
              <p className="kit-lead">The React kit sits on two packages you can also use on their own.</p>
            </header>
            <ul className="kit-links">
              <li>
                <a className="lp-link" href="/core/">
                  WovenUI core: tokens, utilities and mixins
                  <SiteIcon name="arrow-right" className="lp-link__icon" />
                </a>
              </li>
              <li>
                <a className="lp-link" href="/components/">
                  UI components in plain HTML and CSS
                  <SiteIcon name="arrow-right" className="lp-link__icon" />
                </a>
              </li>
              <li>
                <a className="lp-link" href="/playground/">
                  Playground
                  <SiteIcon name="arrow-right" className="lp-link__icon" />
                </a>
              </li>
            </ul>
            <p className="kit-closing">
              AI agents can load{' '}
              <a className="lp-link" href="/react/llms-full.txt">
                <code>/react/llms-full.txt</code>
              </a>
              , the full guide to the React components.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
