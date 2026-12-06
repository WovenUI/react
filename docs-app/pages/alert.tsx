import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function AlertPage() {
  return (
    <Page
      pageTitle="React Alert component"
      id="alert"
      title="Alert"
      subtitle="Inline message in five role colors, with optional description, actions and dismiss."
      components="Alert"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Alert</code> is the React component for an inline message that reports a condition
          in place. It renders the CSS kit <code className="wu-code">wu-alert</code>, which draws its own marker shape,
          so there is no icon prop. Meaning is carried by the title text; the marker repeats it. Dismissal is a
          callback: the alert does not hide itself. For transient feedback after an action use a toast instead.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>
              Five role colors plus a neutral default; success, warning and danger also change the marker shape.
            </span>
          </li>
          <li>
            <span>Title and description, or custom children.</span>
          </li>
          <li>
            <span>Actions row and a labeled dismiss button.</span>
          </li>
        </ul>
      </Section>
      <Section title="Variants" id="variants">
        <p className="woven-note">
          <code className="wu-code">variant</code> sets the role color. Success, warning and danger also change the
          marker shape. Without it the alert is neutral; secondary renders the same.
        </p>
        <ul>
          <li>
            <span><strong>Default</strong>: context that is neither good nor bad.</span>
          </li>
          <li>
            <span><strong>Brand</strong>: an announcement, such as a new feature or a promotion.</span>
          </li>
          <li>
            <span><strong>Success</strong>: something completed, such as rent collected or a lease signed.</span>
          </li>
          <li>
            <span><strong>Warning</strong>: something to review soon, such as a bounced check or an expiring document.</span>
          </li>
          <li>
            <span><strong>Danger</strong>: something broken or blocking, such as overdue maintenance or a failed sync.</span>
          </li>
          <li>
            <span><strong>Info</strong>: helpful context, such as counts, reminders or what happens next.</span>
          </li>
        </ul>
        <Example layout="block" example="alert/variants" />
      </Section>
      <Section title="Content" id="content">
        <Example
          title="Title and description"
          note="The description adds a paragraph under the title. For anything the user needs a sentence to understand."
          layout="block"
          example="alert/description"
        />
        <Example
          title="Block content"
          note="Children replace title and description for markup such as links and emphasis. Use the kit wu-alert-title part for the first line."
          layout="block"
          example="alert/block"
        />
        <Example
          title="Actions"
          note="The actions prop renders the kit wu-alert-actions row, so the next step sits inside the alert and the user does not have to hunt for it."
          layout="block"
          example="alert/actions"
        />
        <Example
          title="Status role"
          note="The alert renders role alert, which interrupts a screen reader. Pass role status for messages that are not urgent."
          layout="block"
          example="alert/status"
        />
      </Section>
      <Section title="Dismissal" id="dismissal">
        <Example
          title="Closable"
          note="A labeled kit wu-alert-close button reports through onClose; render the alert conditionally so it is removed rather than hidden."
          layout="block"
          example="alert/closable"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="Alert" />
      </Section>
      <Section title="Callbacks" id="callbacks">
        <Table kind="callbacks" component="Alert" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="Alert" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              Renders role="alert", so content is announced when it appears; pass role="status" for messages that are
              not urgent. Render alerts conditionally rather than toggling visibility.
            </span>
          </li>
          <li>
            <span>
              The marker is drawn in CSS and has no text; the title carries the meaning. The dismiss button is labeled
              "Dismiss alert".
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              The kit lays out marker, content and dismiss button with logical properties, so the marker leads and the
              dismiss button sits in the end corner in both directions.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
