import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function PageHeaderPage() {
  return (
    <Page
      pageTitle="React Page header component"
      id="page-header"
      title="Page header"
      subtitle="Title block with breadcrumb, meta and actions slots."
      components="PageHeader"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">PageHeader</code> is the React component for the header at the top of a route. It
          owns the page h1 and gives the breadcrumb, supporting facts and primary actions fixed places so every page
          lines up. It renders the CSS kit <code className="wu-code">wu-page-header</code>. The header of this
          documentation page is one. Use it once per route, never inside a card.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Title and subtitle; the title carries no icon.</span>
          </li>
          <li>
            <span>Breadcrumb, meta and actions slots.</span>
          </li>
          <li>
            <span>Bordered option: a rule under the header.</span>
          </li>
        </ul>
      </Section>
      <Section title="Title area" id="title">
        <Example title="Title" note="The h1 alone, for simple list pages." layout="block" example="page-header/title" />
        <Example
          title="Subtitle"
          note="A line of context under the title: a count, a location, a period."
          layout="block"
          example="page-header/subtitle"
        />
        <Example
          title="Bordered"
          note="The bordered prop adds the kit divided modifier: a rule under the header separates it from content that starts without its own surface."
          layout="block"
          example="page-header/bordered"
        />
      </Section>
      <Section title="Slots" id="slots">
        <Example
          title="Breadcrumb"
          note="Detail pages only: a compact, parents-only Breadcrumb above the title. The current page is the title, never the last crumb. List pages have no breadcrumb."
          layout="block"
          example="page-header/breadcrumb"
        />
        <Example
          title="Meta"
          note="Tags, badges and short facts beside the title: a status, a count, occupancy."
          layout="block"
          example="page-header/meta"
        />
        <Example
          title="Actions"
          note="Primary and secondary page actions at the inline end. Keep it to two or three; move the rest into a dropdown."
          layout="block"
          example="page-header/actions"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="PageHeader" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="PageHeader" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>Renders a header element with the title as h1. Use it once per route.</span>
          </li>
          <li>
            <span>Use Breadcrumb in the breadcrumb slot for a navigable, labeled trail.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>Actions sit at the inline end, so the layout mirrors with the reading direction.</span>
          </li>
          <li>
            <span>Actions wrap below the title on narrow screens.</span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
