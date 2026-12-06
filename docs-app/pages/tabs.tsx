import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function TabsPage() {
  return (
    <Page
      pageTitle="React Tabs component"
      id="tabs"
      title="Tabs"
      subtitle="Tab list with an optional panel, controlled or uncontrolled."
      components="Tabs"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Tabs</code> is the React component for a tab list that navigates between panels of
          content. Pass <code className="wu-code">activeTab</code> to control the selection from outside, or omit it and
          the component keeps its own. A function child receives the active id so one function can render every panel.
          For a control that sets a value rather than showing a panel, use Segmented. It renders the CSS kit{' '}
          <code className="wu-code">wu-tabs</code>; the kit script is not loaded, so the component sets aria-selected
          and tabindex itself. Counts render as a kit <code className="wu-code">wu-badge</code>.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>
              Kit line (default), boxed and card styles through underline, pills and enclosed; vertical layout. No
              sizes.
            </span>
          </li>
          <li>
            <span>Icons and counts per tab; disabled tabs are skipped by the keyboard.</span>
          </li>
          <li>
            <span>Roving tabindex with arrow, Home and End keys.</span>
          </li>
          <li>
            <span>Controlled and uncontrolled modes.</span>
          </li>
        </ul>
      </Section>
      <Section title="Modes" id="modes">
        <Example
          title="Controlled with panel"
          note="The example keeps activeTab in its own state and onChange writes it back, so a router can put the tab in a query param. Icons, counts and a disabled tab are declared on the items."
          layout="block"
          example="tabs/controlled"
        />
        <Example
          title="Uncontrolled"
          note="Without activeTab the component starts on the first enabled tab and keeps its own state. Fine for local panels that nothing else needs to know about."
          layout="block"
          example="tabs/uncontrolled"
        />
        <Example
          title="List only"
          note="Without children only the tab list renders; the page shows the content elsewhere, for example a routed outlet."
          layout="block"
          example="tabs/list-only"
        />
        <Example
          title="Custom icons with the icon prop"
          note="Icons come from the tab objects, so the icon prop, as a function, receives the tab and the host decides what to draw per tab. Without it, tab.icon renders as a Phosphor name."
          layout="block"
          example="tabs/icon-slot"
        />
      </Section>
      <Section title="Variants" id="variants">
        <p className="woven-note">The variant names map to the kit styles. From top to bottom:</p>
        <ul>
          <li>
            <span>
              Underline adds no modifier: the kit default line style, a bar under the active tab, for page-level
              sections. Any other value renders the same.
            </span>
          </li>
          <li>
            <span>
              Pills adds the kit boxed modifier: tabs and panel inside one bordered box, for compact switchers inside
              cards.
            </span>
          </li>
          <li>
            <span>
              Enclosed adds the kit card modifier: joined tab boxes, and the selected tab opens into the framed panel
              below.
            </span>
          </li>
        </ul>
        <Example layout="block" example="tabs/variants" />
      </Section>
      <Section title="Layouts" id="layouts">
        <Example
          title="Vertical"
          note="The list stacks on the inline-start side with the selected bar on its inline-end edge, and arrow keys switch to up and down. For long lists of sections in a settings area."
          layout="block"
          example="tabs/vertical"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="Tabs" />
      </Section>
      <Section title="Callbacks" id="callbacks">
        <Table kind="callbacks" component="Tabs" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="Tabs" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              The list has role="tablist" with aria-orientation; each tab is a button with role="tab" and aria-selected.
            </span>
          </li>
          <li>
            <span>
              Only the active tab is in the tab order; arrows, Home and End move between enabled tabs and focus follows
              selection.
            </span>
          </li>
          <li>
            <span>The panel has role="tabpanel" and tabindex="0" so it can be reached from the list.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              Horizontal arrow keys follow the reading direction: under dir="rtl" ArrowLeft moves forward and ArrowRight
              moves back.
            </span>
          </li>
          <li>
            <span>Layout uses logical properties; the vertical variant keeps the list on the inline-start side.</span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
