import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Fragment } from 'react';
import { Link } from 'react-router';
import { Example, Listing } from '../components/docs/example';
import { Text } from '@wovenui/react/components/text';
import { NAV_SECTIONS, docsPath } from '../nav';
import support from '../generated/support.json';

const PACKAGES = [
  {
    name: '@wovenui/core',
    path: '@wovenui/core',
    role: 'Tokens, color scales, utility classes and the element baseline. Your app configures it once.',
  },
  {
    name: '@wovenui/components',
    path: '@wovenui/components',
    role: 'The CSS kit: wu-* blocks with bare compound modifiers (wu-btn brand sm) and state in ARIA attributes, in @layer components. The React styles load it as one bundle; its optional script is not loaded.',
  },
  {
    name: '@wovenui/react',
    path: '@wovenui/react/components/<name>',
    role: 'React components that render the CSS kit markup, plus the provider, hosts and services behind them and the parts the CSS kit lacks (layer, tooltip, data table).',
  },
];

export default function IndexPage() {
  return (
    <Page
      pageTitle="React kit overview"
      id="index"
      title="WovenUI React kit"
      subtitle="React components over the WovenUI SCSS component layer."
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          The WovenUI React kit is a set of React components for React apps that render the WovenUI CSS kit and own its
          state. It is one vocabulary in three packages: core tokens and utilities, the CSS kit, and the React
          components. Every component whitelists its variants, falls back to the default on a typo, spreads{' '}
          <code className="wu-code">...rest</code> last on its root, and carries{' '}
          <code className="wu-code">data-test-*</code> hooks for tests.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>React components over one CSS kit vocabulary, each documented with every variant live.</span>
          </li>
          <li>
            <span>
              One core configuration reskins the kit in light and dark; component variables tune one instance.
            </span>
          </li>
          <li>
            <span>Right to left at both layers, verified with the RTL switch on every page.</span>
          </li>
          <li>
            <span>Four hosts and their services handle everything that floats.</span>
          </li>
        </ul>
      </Section>
      <Section title="Packages" id="packages">
        <div className="wu-table-scroll woven-doc__table" tabIndex={0} role="region" aria-label="Packages">
          <table className="wu-table sm">
            <thead>
              <tr>
                <th scope="col">Package</th>
                <th scope="col">Import path</th>
                <th scope="col">Role</th>
              </tr>
            </thead>
            <tbody>
              {PACKAGES.map((pkg, index) => (
                <tr key={index}>
                  <td>
                    <code className="wu-code">{pkg.name}</code>
                  </td>
                  <td>
                    <code className="wu-code">{pkg.path}</code>
                  </td>
                  <td>{pkg.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Install" id="install">
        <Text text={`Tested on React ${support.reactTested}: the full test suite runs on each of these versions in CI.`} />
        <Example
          title="Styles"
          note="Configure core first, with utility classes on and the core tooltips off, because the kit markup uses core utility classes and TooltipHost draws the tooltips. Then load the React styles once, in the global stylesheet, and import that stylesheet once from the app entry: import './styles/app.scss';"
          layout="block"
          example="index/styles"
        >
          <Text size="sm" muted text="Both compile into one stylesheet through Vite; no runtime CSS is injected." />
        </Example>
        <div className="woven-example">
          <h3 className="woven-subtitle">Mount the hosts</h3>
          <p className="woven-note">
            Wrap the app in WovenProvider once, at the root. It creates the services and renders four hosts after the
            app content, in this order. Menus, popovers and tooltips render into the body layer, or into the layer of
            the open dialog that contains their trigger. With hosts set to false the app renders the same four hosts
            itself.
          </p>
          <div className="woven-example__preview m-block has-code">
            <ul>
              <li>
                <span>
                  Modals and drawers are native dialogs in the browser top layer; each carries its own wu-layer, because
                  a modal dialog makes the body layer inert.
                </span>
              </li>
              <li>
                <span>LayerHost before TooltipHost, so a tooltip on a menu item paints above the menu.</span>
              </li>
              <li>
                <span>Toasts sit one z-index level higher, above everything.</span>
              </li>
            </ul>
          </div>
          <Listing example="index/application" />
        </div>
      </Section>
      <Section title="Theming" id="theming">
        <p className="woven-note">
          The kit owns no colors: every color is a core token. Set the brand in the core configuration and core builds
          its whole scale and every brand state (fill, hover, active, subtle, border, text and text on the fill) for
          light and dark. Overriding --wu-brand at runtime changes only the fill, and in OS dark mode core's dark
          fallback still wins. A data-theme attribute themes one subtree; component variables such as --wu-modal--Width
          tune one instance.
        </p>
        <Example layout="block" example="index/theming">
          <Text
            size="sm"
            muted
            text="The theme toggle in the header sets data-theme on the html element. Try it: every surface, text and border token on this site follows."
          />
        </Example>
      </Section>
      <Section title="Right to left" id="rtl">
        <Example
          note="The kit runs under a dir attribute on the html element with no per-use changes. The SCSS layer is right to left on its own (logical properties, mirrored keyframes); the components add reading-direction arrow keys, LTR pinning for numeric inputs and mirrored directional icons."
          layout="block"
          example="index/rtl"
        >
          <Text
            size="sm"
            muted
            text="The RTL switch in the header flips the whole site. Each component page lists its direction-specific behavior under RTL."
          />
        </Example>
      </Section>
      <Section title="Pages" id="pages">
        {NAV_SECTIONS.map((group, index) => (
          <Fragment key={index}>
            <h3 className="woven-subtitle">{group.label}</h3>
            <nav className="woven-toc" aria-label={group.label}>
              {group.items.map((entry, index) => (
                <Link
                  key={index}
                  to={docsPath(entry.path)}
                  className="woven-toc__link"
                  data-test-woven-toc={entry.path || 'index'}
                >
                  {entry.label}
                </Link>
              ))}
            </nav>
          </Fragment>
        ))}
      </Section>
    </Page>
  );
}
