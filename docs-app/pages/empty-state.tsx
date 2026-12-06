import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function EmptyStatePage() {
  return (
    <Page
      pageTitle="React Empty state component"
      id="empty-state"
      title="Empty state"
      subtitle="Placeholder for a list or region with nothing to show yet."
      components="EmptyState"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">EmptyState</code> is the React component for a region with nothing to show yet. It
          explains why the region is empty and what to do next. It renders the CSS kit{' '}
          <code className="wu-code">wu-empty-state</code>: an icon slot, title, description and an actions row, centered
          in its container. Show it in place of the list, never beside it, and give it the primary next step whenever
          one exists.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Icon from a string or a node.</span>
          </li>
          <li>
            <span>Default and small sizes; dashed border.</span>
          </li>
          <li>
            <span>Actions slot for the next step.</span>
          </li>
        </ul>
      </Section>
      <Section title="Content" id="content">
        <Example
          title="Icon, title, description"
          note="The base form for a first-run screen: what is missing and why."
          layout="block"
          example="empty-state/basic"
        />
        <Example
          title="With an action"
          note="The actions slot holds the next step, so an empty list becomes the place where the first record is created."
          layout="block"
          example="empty-state/actions"
        />
        <Example
          title="Icon node"
          note="A node passed as icon fills the kit wu-empty-state-icon slot, for a Phosphor icon instead of a glyph. Without icon the slot is not rendered."
          layout="block"
          example="empty-state/icon-block"
        />
      </Section>
      <Section title="Sizes" id="sizes">
        <Example
          title="Small"
          note="Kit sm, for use inside a card, panel or table: a filtered list with no matches, where the surrounding controls stay visible. size xs renders the same; any other size renders the default."
          layout="block"
          example="empty-state/sm"
        />
      </Section>
      <Section title="Layouts" id="layouts">
        <Example
          title="Bordered"
          note="Kit dashed: a dashed border marks the region the content will occupy, for drop zones and card bodies."
          layout="block"
          example="empty-state/bordered"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="EmptyState" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="EmptyState" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              The icon slot is aria-hidden; title and description are paragraphs and carry the message. The title is not
              a heading.
            </span>
          </li>
          <li>
            <span>Put the primary next step in the actions slot so it is reachable in reading order.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              Content is centered, so nothing changes with direction. Icons named left or right in the icon node mirror
              automatically.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
