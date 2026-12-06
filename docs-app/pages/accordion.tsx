import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function AccordionPage() {
  return (
    <Page
      pageTitle="React Accordion component"
      id="accordion"
      title="Accordion"
      subtitle="Stacked disclosure panels, single or multiple open."
      components="Accordion"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Accordion</code> is the React component for stacked disclosure panels. Each item is
          a native <code className="wu-code">details</code> element with a <code className="wu-code">summary</code>{' '}
          trigger. The accordion keeps its expanded state in sync with the native toggle. Pass the items, optionally the
          ids to start open, and either let each item render its <code className="wu-code">content</code> string or pass
          a function child that receives the item. Use it for optional detail the user opens on demand; use Tabs when
          one panel must always be visible. It renders the CSS kit <code className="wu-code">wu-accordion</code>.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Single-open by default; multiple with one flag.</span>
          </li>
          <li>
            <span>Initial expansion by id or list of ids.</span>
          </li>
          <li>
            <span>Disabled items stay closed and leave the Tab order.</span>
          </li>
          <li>
            <span>Animated chevron and panel height, reduced motion respected; opt out per accordion.</span>
          </li>
        </ul>
      </Section>
      <Section title="Behavior" id="behavior">
        <Example
          title="Single open"
          note="Opening one panel closes the others, so the list stays short. The last item is disabled and cannot open."
          layout="block"
          example="accordion/basic"
        />
        <Example
          title="Multiple open"
          note="Panels open independently, for reference content the user compares side by side."
          layout="block"
          example="accordion/multiple"
        />
        <Example
          title="Default expanded, one id"
          note="Start with the most relevant panel open so the page is not a wall of closed headings."
          layout="block"
          example="accordion/default-expanded"
        />
        <Example
          title="Default expanded, several ids"
          note="An array of ids opens several panels at first render; it only makes sense with multiple."
          layout="block"
          example="accordion/default-expanded-many"
        />
      </Section>
      <Section title="Motion" id="motion">
        <Example
          title="Without animation"
          note="Animation is on by default: the chevron turns and the panel height glides when the user allows motion. Pass false to open and close instantly."
          layout="block"
          example="accordion/static"
        />
      </Section>
      <Section title="Content" id="content">
        <Example
          title="Block content"
          note="A function child receives each item and replaces its content string, for panels that hold components rather than text."
          layout="block"
          example="accordion/block"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="Accordion" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="Accordion" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              Native details and summary give the disclosure role, expanded state and Enter and Space keys without extra
              ARIA.
            </span>
          </li>
          <li>
            <span>
              Disabled items carry aria-disabled and tabindex="-1" on the summary, so they ignore activation and leave
              the Tab order.
            </span>
          </li>
          <li>
            <span>
              The chevron is drawn in CSS. Collapsed content stays in the DOM and is found by in-page search, which
              opens its item.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              The trigger uses flex layout, so the title and chevron swap sides under dir="rtl". The chevron points down
              and up, so it needs no mirroring.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
