import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function ModalPage() {
  return (
    <Page
      pageTitle="React Modal component"
      id="modal"
      title="Modal"
      subtitle="Native dialog with backdrop, focus trap and scroll lock."
      components="Modal"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Modal</code> is the React component for a modal dialog. It is a native dialog,
          rendered where it is used and opened with showModal() only while open is true. The dialog hook locks page
          scroll, traps Tab, focuses the first control, turns Escape (the cancel event) into onClose, and restores focus
          to the opener on close. It renders the CSS kit <code className="wu-code">wu-modal</code> and ends with its own
          empty <code className="wu-code">wu-layer</code>: menus, popovers and tooltips opened inside it resolve the
          nearest open dialog's layer through the layer service and render there, because a modal dialog makes the rest
          of the page inert. Use a modal for a task that must finish before the page continues; use a drawer for a side
          task that keeps the page in view.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Kit sm, default and lg widths plus full; the body scrolls under a pinned header and footer.</span>
          </li>
          <li>
            <span>Backdrop click, Escape and close button, each individually switchable.</span>
          </li>
          <li>
            <span>
              Kit animated modifier on by default: fades and scales in when the user allows motion, resting at scale
              none so overlays inside are not clipped. animated false turns it off.
            </span>
          </li>
          <li>
            <span>Custom header that receives the title id.</span>
          </li>
          <li>
            <span>Stacked dialogs: Escape and the Tab trap apply to the topmost only.</span>
          </li>
        </ul>
      </Section>
      <Section title="Basic" id="basic">
        <Example
          title="Header, body, footer"
          note="Title and subtitle in the header, body content, and an action row. The opener sets open; every close path reports through onClose."
          example="modal/basic"
        />
      </Section>
      <Section title="Sizes" id="sizes">
        <p className="woven-note">
          <code className="wu-code">size</code> sets the kit width. One modal serves all four buttons here: the state
          value names the size that is open.
        </p>
        <ul>
          <li>
            <span><strong>sm</strong>: confirmations and one-field prompts.</span>
          </li>
          <li>
            <span><strong>md</strong>: no modifier, the kit default width, for short forms with a handful of fields.</span>
          </li>
          <li>
            <span><strong>lg</strong>: longer forms, previews and two-column layouts. xl renders the same.</span>
          </li>
          <li>
            <span><strong>full</strong>: fills the viewport with no radius and the body scrolls, for media viewers.</span>
          </li>
        </ul>
        <Example example="modal/sizes" />
      </Section>
      <Section title="Body" id="body">
        <Example
          title="Scrollable"
          note="The body scrolls while header and footer stay pinned, so the actions never leave the screen on long content."
          example="modal/scrollable"
        />
      </Section>
      <Section title="Dismissal" id="dismissal">
        <Example
          title="No close button"
          note="showClose false removes the header X, for dialogs that must end through their own buttons."
          example="modal/no-close"
        />
        <Example
          title="Backdrop click ignored"
          note="closeOnBackdrop false keeps a half-filled form from vanishing on a stray click outside it."
          example="modal/no-backdrop"
        />
        <Example
          title="Escape ignored"
          note="closeOnEsc false for a dialog that owns an in-progress request; pair it with a disabled close while busy. The X, the backdrop and the footer button still close it."
          example="modal/no-esc"
        />
      </Section>
      <Section title="Custom header" id="header">
        <Example
          title="Header prop"
          note="As a function, the header prop receives the generated title id; put it on your heading so the dialog keeps its accessible name. The header replaces the whole header, close button included, so close from the footer, the backdrop or Escape."
          example="modal/header"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="Modal" />
      </Section>
      <Section title="Callbacks" id="callbacks">
        <Table kind="callbacks" component="Modal" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="Modal" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              A native dialog opened with showModal(), labeled by the title or the custom header's heading; the rest of
              the page is inert while it is open.
            </span>
          </li>
          <li>
            <span>
              Tab is trapped inside the topmost dialog; the first meaningful control is focused on open, skipping the
              close button; focus returns to the opener on close.
            </span>
          </li>
          <li>
            <span>Body scroll is locked while any dialog is open and restored when the last one closes.</span>
          </li>
          <li>
            <span>
              Escape arrives as the dialog's cancel event, which is always canceled and reported through onClose. A
              click outside the dialog's box closes it unless closeOnBackdrop is false.
            </span>
          </li>
          <li>
            <span>
              Menus, popovers and tooltips opened inside the dialog render into its own layer, so they stay interactive.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              The panel is centered with inset and auto margins rather than a translate, so it needs no
              direction-specific rule; header and footer use logical gaps.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
