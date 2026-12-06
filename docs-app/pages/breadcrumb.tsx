import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

const ITEM_ROWS = [
  { name: 'label', type: 'string', default: '', description: 'Visible text.' },
  { name: 'href', type: 'string', default: '"#"', description: 'Renders an anchor.' },
  {
    name: 'onClick',
    type: 'function',
    default: '',
    description: 'Renders a button instead of an anchor; takes precedence over href.',
  },
];

export default function BreadcrumbPage() {
  return (
    <Page
      pageTitle="React Breadcrumb component"
      id="breadcrumb"
      title="Breadcrumb"
      subtitle="Navigable trail to the current page."
      components="Breadcrumb"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Breadcrumb</code> is the React component for a trail of links to the current page.
          By default the last item is the current page and renders as plain text with{' '}
          <code className="wu-code">aria-current="page"</code>. Other items render as anchors when they carry an href,
          or buttons when they carry an onClick. In a page header, pass <code className="wu-code">parentsOnly</code> so
          every item is a parent link and the header title names the current page. It renders the CSS kit{' '}
          <code className="wu-code">wu-breadcrumb</code>.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Router link, anchor or button items from one items array.</span>
          </li>
          <li>
            <span>Current page derived from position, or none with parentsOnly.</span>
          </li>
          <li>
            <span>Compact size and a slash separator.</span>
          </li>
        </ul>
      </Section>
      <Section title="Items" id="items">
        <Example
          title="Links"
          note="Items with href render as anchors, so the trail works with the browser: hover shows the target, middle-click opens a tab."
          layout="block"
          example="breadcrumb/basic"
        />
        <Example
          title="Routes, parents only"
          note="Items with href render as links; the kit has no router, so an href is a full URL path. With parentsOnly every item is a link and none is marked current: the form a detail page header uses."
          layout="block"
          example="breadcrumb/routes"
        />
        <Example
          title="Click handlers"
          note="Items with onClick render as buttons, for trails that drive in-app state such as a folder tree or a wizard."
          layout="block"
          example="breadcrumb/click"
        />
        <Example
          title="Single item"
          note="One item is the current page alone; render it so the header layout stays stable on top-level pages."
          layout="block"
          example="breadcrumb/single"
        />
      </Section>
      <Section title="Styles" id="styles">
        <Example
          title="Compact"
          note="The compact prop adds the kit sm modifier: smaller type, the form used inside a page header."
          layout="block"
          example="breadcrumb/compact"
        />
        <Example
          title="Slash separator"
          note="A separator of slash adds the kit slash modifier instead of the default chevron. Any other value keeps the chevron."
          layout="block"
          example="breadcrumb/slash"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="Breadcrumb" />
        <h3 className="woven-subtitle">Item shape</h3>
        <Table kind="args" rows={ITEM_ROWS} />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>Renders a nav labeled "Breadcrumb" wrapping an ordered list.</span>
          </li>
          <li>
            <span>The current item carries aria-current="page"; separators are drawn by CSS and not read aloud.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              Item spacing is inline-logical and the chevron separator mirrors, so the trail reads right to left under
              dir="rtl".
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
