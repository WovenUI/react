import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function ProgressPage() {
  return (
    <Page
      pageTitle="React Progress component"
      id="progress"
      title="Progress"
      subtitle="Linear bar and circular ring for determinate and indeterminate progress."
      components="Progress, ProgressCircle"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Progress</code> and <code className="wu-code">ProgressCircle</code> are the React
          components for showing how far a task has run. Both clamp the value to 0..100. The bar is the CSS kit{' '}
          <code className="wu-code">wu-progress</code> on a native <code className="wu-code">progress</code> element;
          the ring is <code className="wu-code">wu-progress-circle</code> with{' '}
          <code className="wu-code">role="progressbar"</code> and its value in the{' '}
          <code className="wu-code">--wu-progress-circle--Value</code> variable. Use the bar inside rows and forms, the
          ring in KPI tiles.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Default fill plus four role colors; three bar heights and three ring sizes.</span>
          </li>
          <li>
            <span>Indeterminate bar with the kit sliding segment.</span>
          </li>
          <li>
            <span>
              Optional label, default "{'{'}value{'}'}%" or custom text.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="Bar: value" id="bar-value">
        <Example
          title="Live value"
          note="The bar follows a state value; the tooltip on the button reads the same value live. Update it as the underlying work reports progress."
          layout="stack"
          example="progress/live"
        />
        <Example
          title="Custom label"
          note="label replaces the percentage with a count, for quotas where the numbers mean more than the ratio."
          layout="stack"
          example="progress/label"
        />
        <Example
          title="Clamped"
          note="Values outside 0..100 are clamped, so an over-quota figure renders as full rather than overflowing."
          layout="stack"
          example="progress/clamp"
        />
      </Section>
      <Section title="Bar: variants" id="bar-variants">
        <p className="woven-note">
          Without <code className="wu-code">variant</code> the bar takes the kit default fill, for a task the user
          started such as an upload; brand and secondary render the same. Success marks completion or a target being
          met, warning a quota that is filling up, danger a limit about to be exceeded, and info a measure such as
          occupancy.
        </p>
        <Example layout="stack" example="progress/bar-variants" />
      </Section>
      <Section title="Bar: sizes and states" id="bar-styles">
        <Example
          title="Sizes"
          note="size sets the track height: sm for table cells and list rows, the default for cards and forms, lg for a page-level upload or import."
          layout="stack"
          example="progress/bar-sizes"
        />
        <Example
          title="Indeterminate"
          note="No value attribute, so the kit slides a segment across the track. Prefer a real value as soon as one exists."
          layout="stack"
          example="progress/indeterminate"
        />
        <h3 className="woven-subtitle">Bar props</h3>
        <Table kind="args" component="Progress" />
      </Section>
      <Section title="Circle: variants" id="circle-variants">
        <p className="woven-note">
          The ring takes the same roles as the bar. Without <code className="wu-code">variant</code> it uses the kit
          default fill.
        </p>
        <Example example="progress/circle-variants" />
      </Section>
      <Section title="Circle: sizes" id="circle-styles">
        <Example
          title="Sizes"
          note="sm sits beside a value in a stat tile or a table row, the default suits cards, and lg is a hero ring for a dashboard headline."
          example="progress/circle-sizes"
        />
        <Example
          title="Without text"
          note="The ring alone, when the value is printed elsewhere. Pass aria-label so the progressbar has a name."
          example="progress/circle-no-text"
        />
        <h3 className="woven-subtitle">Circle props</h3>
        <Table kind="args" component="ProgressCircle" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              The bar is a native progress element; with showText its label element names it through for. When that
              label is only the value, or there is no label, pass aria-label.
            </span>
          </li>
          <li>
            <span>
              The ring renders role="progressbar" with aria-valuenow, aria-valuemin="0" and aria-valuemax="100"; pass
              aria-label to name it.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>The native bar fills from the inline start, so it mirrors under dir="rtl".</span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
