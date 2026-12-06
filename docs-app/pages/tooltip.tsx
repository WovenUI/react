import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

const ATTRIBUTES = [
  {
    name: 'data-tooltip',
    type: 'text',
    default: '',
    description:
      'The whole API: any element with this attribute shows the text on hover and focus. Text only, no markup.',
  },
  {
    name: 'data-tooltip-position',
    type: '"top" | "bottom" | "start" | "end" | "top-start" | "top-end" | "bottom-start" | "bottom-end"',
    default: '"top"',
    description:
      'Preferred placement, logical. Side placements flip when there is under 260px of room; top and bottom flip within 64px of the viewport edge; corner placements also swap ends when the box would overflow. Unknown values render top.',
  },
  {
    name: 'data-tooltip-theme',
    type: '"light" | "dark"',
    default: '',
    description:
      'Fixes the tooltip theme whatever the page theme. Without it, or with any other value, the tooltip takes the default look, the inverse of the page.',
  },
];

export default function TooltipPage() {
  return (
    <Page
      pageTitle="React Tooltip component"
      id="tooltip"
      title="Tooltip"
      subtitle="One delegated mechanism: a data attribute on any element."
      components="TooltipHost"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">TooltipHost</code> is the React component that shows every tooltip on the page;
          WovenProvider mounts it once at the root. There is no per-instance tooltip component. Add{' '}
          <code className="wu-code">data-tooltip="..."</code> to any element; the host installs delegated listeners on
          the document and renders a single positioned element only while a tooltip is shown, into the layer the layer
          service resolves from the trigger: the nearest open dialog's own <code className="wu-code">wu-layer</code>,
          else the body layer, so a tooltip inside a modal or drawer is not blocked. The tooltip takes core's tooltip
          look; the CSS kit adds none. A trigger costs zero extra DOM nodes and zero listeners, which is why a table
          with a thousand rows is fine. Use it for a short description of a control; anything that needs markup or
          interaction is a popover.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Hover and focus triggers; Escape, scroll, resize and a tap elsewhere dismiss.</span>
          </li>
          <li>
            <span>
              Logical placements with flip rules and a fit helper that slides the box inside the viewport while the
              arrow keeps pointing at the trigger.
            </span>
          </li>
          <li>
            <span>Content is read at show time and kept live by a mutation observer.</span>
          </li>
          <li>
            <span>Automatic aria-describedby on the trigger while visible.</span>
          </li>
          <li>
            <span>A fixed light or dark theme, independent of the page theme.</span>
          </li>
        </ul>
      </Section>
      <Section title="Basic" id="basic">
        <Example
          title="Attribute on a button"
          note="The attribute is the API. Hover or focus the button; the host shows the text above it after a short delay."
          example="tooltip/basic"
        />
        <Example
          title="On plain text"
          note="Any element works. Give non-interactive text a tabindex so keyboard users can reach the description too."
          example="tooltip/text"
        />
      </Section>
      <Section title="Positions" id="positions">
        <p className="woven-note">
          <code className="wu-code">data-tooltip-position</code> sets the preferred placement, resolved against the
          document direction.
        </p>
        <ul>
          <li>
            <span><strong>top</strong>: the default. Above the trigger, out of the way of what the pointer is about to click.</span>
          </li>
          <li>
            <span><strong>bottom</strong>: below the trigger, for controls in a top bar where there is no room above.</span>
          </li>
          <li>
            <span>
              <strong>start</strong>: on the inline-start side, for controls at the end of a row. Flips when there is under 260px of
              room.
            </span>
          </li>
          <li>
            <span><strong>end</strong>: on the inline-end side, for a collapsed sidebar rail. Flips likewise.</span>
          </li>
          <li>
            <span>
              <strong>bottom-start</strong>: below, with the box running toward the inline start from the trigger's start edge, for
              triggers at the inline end of a row. top-start, top-end and bottom-end follow the same rule.
            </span>
          </li>
        </ul>
        <Example example="tooltip/positions" />
      </Section>
      <Section title="Theme" id="theme">
        <Example
          title="Light and dark"
          note="By default the tooltip is the inverse of the page. data-tooltip-theme fixes it either way and holds on both page themes: light for a tooltip over a dark toolbar or image, dark for a tooltip over a light hero."
          example="tooltip/theme"
        />
      </Section>
      <Section title="Triggers" id="triggers">
        <Example
          title="Disabled control"
          note="A disabled button receives no pointer events, so the attribute goes on a wrapping span. The common way to explain why an action is unavailable."
          example="tooltip/disabled"
        />
        <Example
          title="Icon-only control"
          note="aria-label is the name, the tooltip is the description. Only use aria-label when the element has no accessible name of its own."
          example="tooltip/icon-only"
        />
        <Example
          title="Field help is not a tooltip"
          note="Field with a tooltip prop renders the kit wu-field-help button and opens the text in a native popover, not through this host, so it works by click, touch and keyboard. See the Field page."
          layout="stack"
          example="tooltip/field"
        />
        <Example
          title="Live content"
          note="Keep hovering and click: the text updates in place because the host observes the attribute. State-dependent hints need no special handling."
          example="tooltip/live"
        />
      </Section>
      <Section title="Attributes" id="attributes">
        <Table kind="attributes" rows={ATTRIBUTES} />
      </Section>
      <Section title="Service" id="service">
        <p className="woven-note">
          The <code>tooltip</code> service is driven by <code>TooltipHost</code>; application code rarely calls it. See
          Tooltip internals on the Internals page for the host and the fit helper.
        </p>
        <h3 className="woven-subtitle">Methods</h3>
        <Table kind="methods" component="useTooltip" />
        <h3 className="woven-subtitle">State</h3>
        <Table kind="states" component="useTooltip" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              Never write role="tooltip" on a trigger: it replaces the element's own role. The host owns that role on
              the rendered element.
            </span>
          </li>
          <li>
            <span>
              aria-describedby is set on the trigger while the tooltip is visible and removed on hide, unless the
              trigger already had one.
            </span>
          </li>
          <li>
            <span>Focus shows the tooltip, so keyboard users get the same hint; Escape hides it.</span>
          </li>
          <li>
            <span>Text only. Anything that needs markup or interaction is a popover.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              start and end are resolved against the html dir once per show and mapped to the physical m-left and
              m-right classes; those two classes are physical on purpose.
            </span>
          </li>
          <li>
            <span>
              The fit shift uses translate rather than transform so the placement modifiers keep ownership of transform.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
