import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function PopoverPage() {
  return (
    <Page
      pageTitle="React Popover component"
      id="popover"
      title="Popover"
      subtitle="Click-triggered panel, hosted on the nearest layer."
      components="Popover"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Popover</code> is the React component for a small non-modal panel anchored to a
          trigger. It holds rich content next to the trigger in a CSS kit <code className="wu-code">wu-popover</code>{' '}
          panel. Like the dropdown menu it renders while open into the layer the layer service resolves from the
          trigger: the nearest open dialog's own <code className="wu-code">wu-layer</code>, else the body layer. So it
          escapes clipping ancestors and stays usable inside a modal or drawer, and the anchor hook positions and
          flips it. The kit script is not used: the panel is a manual popover element and the component owns the open
          state. Use it for a small form or a confirmation that does not deserve a modal; use a tooltip for text alone.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>
              Four logical placements with automatic flip; start and end move below or above the trigger when neither
              side fits, so the panel never covers it.
            </span>
          </li>
          <li>
            <span>
              Optional title; body and footer slots. No close button and no arrow: Escape and an outside click close it.
            </span>
          </li>
          <li>
            <span>
              Closes on Escape, an outside click, or once the trigger scrolls out of view; scroll and resize otherwise
              reposition it. Closing from inside the panel returns focus to the trigger.
            </span>
          </li>
          <li>
            <span>Controlled and uncontrolled modes.</span>
          </li>
        </ul>
      </Section>
      <Section title="Modes" id="modes">
        <Example
          title="Uncontrolled"
          note="The popover keeps its own open state; the trigger prop is a function that receives toggle and isOpen. The common case."
          example="popover/uncontrolled"
        />
        <Example
          title="Controlled"
          note="The caller owns the open flag: the trigger reports through onToggle and every close path reports through onClose. For popovers a page must open from elsewhere."
          example="popover/controlled"
        />
      </Section>
      <Section title="Placements" id="placements">
        <p className="woven-note">
          <code className="wu-code">placement</code> sets the preferred side, and the panel flips to the opposite side
          when it does not fit.
        </p>
        <ul>
          <li>
            <span><strong>top</strong>: above the trigger, for controls near the bottom of the viewport.</span>
          </li>
          <li>
            <span><strong>bottom</strong>: below the trigger; the default and the natural reading order.</span>
          </li>
          <li>
            <span><strong>start</strong>: beside the trigger on the inline-start side, for controls at the end of a row.</span>
          </li>
          <li>
            <span>
              <strong>end</strong>: beside the trigger on the inline-end side, for controls at the start of a row. On a narrow screen,
              where neither side fits, start and end move below or above the trigger.
            </span>
          </li>
          <li>
            <span>
              <strong>align="end"</strong>: hangs the panel from the trigger's end edge instead of centering it, for a control at the end
              of a row so the panel stays on screen.
            </span>
          </li>
        </ul>
        <Example example="popover/placements" />
      </Section>
      <Section title="Slots" id="slots">
        <Example
          title="No title"
          note="Without a title the panel holds only its body; Escape and an outside click close it. For a small panel whose content is self-explanatory."
          example="popover/no-title"
        />
        <Example
          title="Footer"
          note="The footer row holds the panel's action, for a lightweight confirmation next to the control that triggers it."
          example="popover/footer"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="Popover" />
      </Section>
      <Section title="Callbacks" id="callbacks">
        <Table kind="callbacks" component="Popover" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="Popover" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>The panel is role="dialog", labeled by the title when one is given. It does not trap focus.</span>
          </li>
          <li>
            <span>
              Keyboard order follows a native popover: opening leaves focus on the trigger, Tab from the trigger enters
              the panel (its first control, else the panel itself), Shift+Tab from the start of the panel returns to the
              trigger, and Tab past its end moves on to the control after the trigger.
            </span>
          </li>
          <li>
            <span>
              Escape closes it and stops propagation, so a modal or drawer underneath stays open. Closing from inside
              the panel returns focus to the trigger.
            </span>
          </li>
          <li>
            <span>Set aria-expanded on the trigger from the isOpen it receives when the trigger is a button.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              start and end placements resolve against the trigger's computed direction; the panel copies the trigger's
              dir.
            </span>
          </li>
          <li>
            <span>The panel has no arrow, so nothing else needs mirroring.</span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
