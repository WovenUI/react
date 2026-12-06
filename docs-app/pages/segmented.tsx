import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function SegmentedPage() {
  return (
    <Page
      pageTitle="React Segmented component"
      id="segmented"
      title="Segmented"
      subtitle="Single- or multi-choice control rendered as one joined switch."
      components="Segmented"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Segmented</code> is the React component for a segmented control, which sets a value.
          Unlike Tabs, which navigate between panels, it behaves as a radio group in single mode and as a set of
          checkboxes in multiple mode, and announces itself that way. It renders the CSS kit{' '}
          <code className="wu-code">wu-segmented</code> with a native radio or checkbox in every segment. Use it for two
          to five short choices that change a view or a filter at once.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Icon plus label, icon only, or label only per option.</span>
          </li>
          <li>
            <span>Single or multiple selection; controlled or uncontrolled.</span>
          </li>
          <li>
            <span>Kit sm and lg sizes, equal or label-sized segments, and a full-width layout.</span>
          </li>
          <li>
            <span>Arrow, Home and End keys; disabled options are skipped.</span>
          </li>
        </ul>
      </Section>
      <Section title="Options" id="options">
        <Example
          title="Icon and label"
          note="Each option carries a Phosphor icon and a label. The richest form, for view switchers at the top of a page."
          layout="block"
          example="segmented/icons"
        />
        <Example
          title="Custom icons with the icon prop"
          note="Icons come from the option objects, so the icon prop, as a function, receives the option and the host draws what it likes per option. Without it, option.icon renders as a Phosphor name."
          layout="block"
          example="segmented/icon-slot"
        />
        <Example
          title="Icon only"
          note="Labels move to a visually hidden span, so they stay the accessible names, and each segment gets a title; for toolbars where the icons are universally understood."
          layout="block"
          example="segmented/icon-only"
        />
        <Example
          title="Label only with a disabled option"
          note="Plain text segments; a disabled option stays visible so the user knows the choice exists."
          layout="block"
          example="segmented/plain"
        />
        <Example
          title="Value keys"
          note="Options keyed by value instead of id work the same, so an existing options array drops in unchanged."
          layout="block"
          example="segmented/value-keyed"
        />
      </Section>
      <Section title="Modes" id="modes">
        <Example
          title="Uncontrolled"
          note="Without value the control starts on the first enabled option and keeps its own state."
          layout="block"
          example="segmented/uncontrolled"
        />
        <Example
          title="Multiple"
          note="Several segments raised at once; the value is an array and each segment is a checkbox. For filters such as amenities."
          layout="block"
          example="segmented/multiple"
        />
      </Section>
      <Section title="Sizes and layout" id="sizes">
        <h3 className="woven-subtitle">Sizes</h3>
        <p className="woven-note">From top to bottom: kit sm, the default and kit lg.</p>
        <ul>
          <li>
            <span>Small matches sm buttons in toolbars and card headers; size xs renders the same.</span>
          </li>
          <li>
            <span>Large is for a prominent mode switch at the top of a screen; size xl renders the same.</span>
          </li>
        </ul>
        <Example layout="block" example="segmented/sizes" />
        <Example
          title="Fill"
          note="Without fill the control sizes to its content. The kit has no fill modifier; fill adds the core w-full utility and the segments share the width, for phones and narrow cards."
          layout="block"
          example="segmented/fill"
        />
        <Example
          title="Fit"
          note="Segments share equal widths by default. fit adds the kit fit modifier, so each segment is as wide as its label; for labels of very different lengths, such as filters in a list toolbar."
          layout="block"
          example="segmented/fit"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="Segmented" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="Segmented" />
      </Section>
      <Section title="Callbacks" id="callbacks">
        <Table kind="callbacks" component="Segmented" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              Single mode renders role="radiogroup" with native radios sharing one name; multiple mode renders
              role="group" with native checkboxes. The checked state is native.
            </span>
          </li>
          <li>
            <span>
              Arrow keys, Home and End move between enabled segments. Single mode moves the value with focus; multiple
              mode only moves focus, so Space toggles.
            </span>
          </li>
          <li>
            <span>
              Icon-only segments keep their label in a visually hidden span and a title attribute; icons are
              aria-hidden.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>Arrow keys follow the reading direction, as in Tabs.</span>
          </li>
          <li>
            <span>
              The kit draws the joined segments with logical properties, so the rounded ends stay on the outer segments
              in both directions.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
