import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

const CLASSES = [
  { name: 'wu-info-row total', description: 'Strong line above, regular label text and a larger value.' },
  {
    name: 'wu-card-link',
    description: 'Link stretched over the whole card; put it on the one real link, usually in the title.',
  },
];

export default function CardPage() {
  return (
    <Page
      pageTitle="React Card component"
      id="card"
      title="Card, Stat, Info row, List item"
      subtitle="Surfaces and rows that group related content."
      components="Card, Stat, InfoRow, ListItem"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Card</code> is the React component for the CSS kit{' '}
          <code className="wu-code">wu-card</code>, with optional header, body and footer parts. Stat is one figure (
          <code className="wu-code">wu-stat</code>
          ), InfoRow a label and value line (<code className="wu-code">wu-info-row</code>
          ), and ListItem a <code className="wu-code">wu-list-item</code> row with main content and trailing actions.
          Kit parts are thin: a stat is not a card, so pages put a stat inside a card. Reach for Panel instead of Card
          for a flat settings or data region.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Card header from props or the header prop; body from the body prop or children; footer slot.</span>
          </li>
          <li>
            <span>One card look; the kit has no compact, flat, raised, accent or selected styles.</span>
          </li>
          <li>
            <span>
              Stat with label, value and change line; success or danger change line; three value sizes; link modes.
            </span>
          </li>
          <li>
            <span>InfoRow value from a prop or children.</span>
          </li>
          <li>
            <span>ListItem with main and actions slots.</span>
          </li>
        </ul>
      </Section>
      <Section title="Card: header and slots" id="card-slots">
        <Example
          title="Title"
          note="A title alone renders the header; the children become the body. The everyday card."
          example="card/title"
        />
        <Example
          title="Title and subtitle"
          note="The subtitle carries a secondary fact under the title, such as the unit or the period."
          example="card/subtitle"
        />
        <Example
          title="Header prop"
          note="Replaces the title area with your own markup when the header needs a badge, an avatar or a menu."
          example="card/header-block"
        />
        <Example
          title="Body and footer props"
          note="Named body and footer slots give actions a fixed place at the bottom; the footer aligns them to the end."
          example="card/slots"
        />
      </Section>
      <Section title="Card: link and reference" id="card-link">
        <Example
          title="Whole card as a link"
          note="Put the kit wu-card-link class on the one real link, usually in the title; it stretches over the whole card while other controls stay clickable above it."
          example="card/linked"
        />
        <h3 className="woven-subtitle">Card props</h3>
        <Table kind="args" component="Card" />
        <h3 className="woven-subtitle">Card blocks</h3>
        <Table kind="blocks" component="Card" />
      </Section>
      <Section title="Stat" id="stat">
        <h3 className="woven-subtitle">Variants</h3>
        <ul>
          <li>
            <span>
              <strong>Default</strong>: a neutral, muted change line for a figure with no judgment, such as a total count. Any variant
              other than success or danger renders the same.
            </span>
          </li>
          <li>
            <span><strong>Success</strong>: the change line turns success, for a figure that is on target.</span>
          </li>
          <li>
            <span><strong>Danger</strong>: the change line turns danger, for a figure that needs action.</span>
          </li>
        </ul>
        <Example example="card/stat-variants" />
        <Example
          title="Stat inside a card"
          note="The kit stat is a value and a label, not a tile. Compose it inside a Card for a KPI tile."
          example="card/stat-in-card"
        />
        <Example title="Sizes" note="Kit sm and lg change the value size." example="card/stat-sizes" />
        <Example
          title="Link"
          note="With href the stat renders as an anchor, for a figure that opens its list."
          example="card/stat-route"
        />
        <Example
          title="Label and value only"
          note="Icon and delta are optional; the value is always rendered."
          example="card/stat-bare"
        />
        <h3 className="woven-subtitle">Stat props</h3>
        <Table kind="args" component="Stat" />
        <h3 className="woven-subtitle">Stat blocks</h3>
        <Table kind="blocks" component="Stat" />
      </Section>
      <Section title="Info row" id="info-row">
        <Example
          title="Label and value"
          note="One fact per row inside a card, for summaries and detail panels."
          layout="block"
          example="card/info-row"
        />
        <Example
          title="Block value"
          note="Children replace the plain value with a badge, a link or a button."
          layout="block"
          example="card/info-row-block"
        />
        <Example
          title="Total row"
          note="The total modifier has no prop: a strong line above and a larger value."
          layout="block"
          example="card/info-row-total"
        />
        <h3 className="woven-subtitle">Info row props</h3>
        <Table kind="args" component="InfoRow" />
        <h3 className="woven-subtitle">Info row blocks</h3>
        <Table kind="blocks" component="InfoRow" />
      </Section>
      <Section title="List item" id="list-item">
        <Example
          title="Main and actions"
          note="A row with content that fills and controls that trail, for pick lists and assignment panels."
          layout="block"
          example="card/list-item"
        />
        <h3 className="woven-subtitle">List item blocks</h3>
        <Table kind="blocks" component="ListItem" />
      </Section>
      <Section title="Raw classes" id="classes">
        <p className="woven-note">
          Modifiers the stylesheets ship with no matching prop. Pass them through <code>className</code>.
        </p>
        <Table kind="classes" rows={CLASSES} />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              The card title is an h3. Keep one h2 above a group of cards so the heading outline stays in order.
            </span>
          </li>
          <li>
            <span>
              A linked card keeps one real link (wu-card-link), so keyboard and screen reader users get a single named
              target.
            </span>
          </li>
          <li>
            <span>Keep the signed number as text in the stat change line; color never replaces it.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              Header, InfoRow and ListItem are flex rows with logical gaps, so labels lead and actions trail in both
              directions.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
