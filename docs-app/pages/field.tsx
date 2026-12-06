import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

const CLASSES = [
  {
    name: 'wu-field-row',
    description: 'Kit row of fields that wrap and share a size (sm, lg); items align at their bottom edge.',
  },
  { name: 'wu-filter-row', description: 'Auto-fitting grid of fields; the column count follows the viewport width.' },
  {
    name: 'wu-field-label visually-hidden',
    description:
      'Kit label with hidden text that keeps its line, so a control without a visible label (a button) shares the baseline of its neighbors. It needs real text.',
  },
];

export default function FieldPage() {
  return (
    <Page
      pageTitle="React Field component"
      id="field"
      title="Field and form layout"
      subtitle="Label, message and help around any control; action rows and filter rows."
      components="Field, FieldGroup, FormActions"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Field</code> is the React component for the label and message around a form control.
          It wires the label to whatever control it wraps. A native input, textarea or select gets a{' '}
          <code className="wu-code">for</code>/<code className="wu-code">id</code> pair; a combobox, listbox or button
          gets <code className="wu-code">aria-labelledby</code>. The optional help button renders outside the label
          element on purpose, because anything inside a label joins the control's accessible name. Every form control on
          a page belongs inside a Field.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>
              Label, required marker and one message, hint, toned by status; on a reserved line when hint is passed.
            </span>
          </li>
          <li>
            <span>
              Validation status (error, warning, success) wired to aria-invalid and aria-describedby on any control.
            </span>
          </li>
          <li>
            <span>Floating label mode, and FieldGroup for radio and checkbox sets.</span>
          </li>
          <li>
            <span>Automatic label association for native and ARIA controls.</span>
          </li>
          <li>
            <span>Horizontal layout.</span>
          </li>
          <li>
            <span>Label help button that opens a native popover.</span>
          </li>
          <li>
            <span>FormActions aligns a button row; wu-field-row and wu-filter-row lay out rows of fields.</span>
          </li>
        </ul>
      </Section>
      <Section title="Field: label and text" id="field-text">
        <Example
          title="Label"
          note="The minimum: a label linked to the control by for and id. The default for every form field."
          layout="stack"
          example="field/label"
        />
        <Example
          title="Required"
          note="Sets aria-required on the control, so assistive technology announces it, and the kit draws the label asterisk from that attribute. Add the native required attribute too when the browser should block submit."
          layout="stack"
          example="field/required"
        />
        <Example
          title="Hint"
          note="Helper text under the control for format or consequence."
          layout="stack"
          example="field/hint"
        />
        <Example
          title="Error"
          note='status="error" turns hint into the validation message with the kit error marker. The control gets aria-invalid and the danger border automatically.'
          layout="stack"
          example="field/error"
        />
      </Section>
      <Section title="Validation" id="validation">
        <Example
          title="Status"
          note="The status prop takes error, warning or success and sets the tone of hint, the one message. Field writes aria-invalid, aria-describedby and data-wu-field-status onto the control; only error is styled, through aria-invalid, so the border always matches what assistive technology hears. A warning message renders as info."
          layout="stack"
          example="field/statuses"
        />
        <Example
          title="Every control"
          note="Select, Dropdown, Checkbox and Toggle take the same status from the Field around them."
          layout="stack"
          example="field/status-controls"
        />
        <Example
          title="Reserved message line and numeric keyboard"
          note='Passing hint, even while it is empty, adds the kit reserve-space modifier, which reserves one message line, so a message appears without moving anything below it. Type a letter to see the error. The message is read when the control is focused; it is not announced while typing. inputmode="numeric" opens the number pad for a code that is not a quantity.'
          layout="stack"
          example="field/reserve-space"
        />
      </Section>
      <Section title="Floating label" id="floating-label">
        <Example
          title="Placeholder as label"
          note="Without label, placeholder becomes a real label inside the control. It rises onto the top border on focus or once there is a value, typed or set in code, and never disappears; the raised state is pure CSS. A custom control such as Autocomplete keeps its label raised. Format guidance belongs in hint. Pass the placeholder a function child receives to a Select or Autocomplete."
          layout="stack"
          example="field/floating"
        />
      </Section>
      <Section title="Field group" id="field-group">
        <Example
          title="Radios with an error"
          note="FieldGroup renders a fieldset and legend with one message. required marks the radios required, and the kit draws the legend asterisk. Its status reaches every control inside; the message ids go on the fieldset."
          layout="stack"
          example="field/field-group"
        />
        <h3 className="woven-subtitle">FieldGroup props</h3>
        <Table kind="args" component="FieldGroup" />
      </Section>
      <Section title="Autofill and keyboards" id="autofill">
        <ul>
          <li>
            <span>
              Browser autofill keeps the surface color and regular text color in both themes; the focus ring and status
              borders stay visible over it.
            </span>
          </li>
          <li>
            <span>
              <strong>Phones</strong>: type="tel" with inputmode="tel". Codes, OTPs, check and postal numbers: type="text" with
              inputmode="numeric" and pattern="[0-9]*". Money and quantities keep type="number".
            </span>
          </li>
        </ul>
      </Section>
      <Section title="Field: layout" id="field-layout">
        <Example
          title="Horizontal"
          note="Label beside the control, for settings panels and short forms where vertical space matters."
          layout="stack"
          example="field/horizontal"
        />
      </Section>
      <Section title="Field: help" id="field-tooltip">
        <Example
          title="Label help"
          note="The kit wu-field-help button beside the label opens the text in a native popover, by click, touch or keyboard. For definitions too long for a hint; the button stays outside the label so it does not become part of the control's name."
          layout="stack"
          example="field/tooltip"
        />
      </Section>
      <Section title="Field: non-native controls" id="field-aria">
        <Example
          title="Combobox"
          note="A Dropdown has no native input to label, so the field sets aria-labelledby on the combobox or trigger button, skipping the help button."
          layout="stack"
          example="field/combobox"
        />
        <Example
          title="Toggle"
          note="A toggle's native input receives the label id, so the field label names it and the horizontal layout reads as a settings row."
          layout="stack"
          example="field/toggle"
        />
        <h3 className="woven-subtitle">Field props</h3>
        <Table kind="args" component="Field" />
        <h3 className="woven-subtitle">Field blocks</h3>
        <Table kind="blocks" component="Field" />
      </Section>
      <Section title="Filter row" id="filter-row">
        <Example
          title="Responsive filter bar"
          note="An auto-fitting grid whose column count follows the viewport. The unlabeled control takes a wu-field-label visually-hidden label to share the baseline. Filters show no messages, so no Field passes hint and none reserves a message line. Use it above every list."
          layout="block"
          example="field/filter-row"
        />
        <Table kind="classes" rows={CLASSES} />
      </Section>
      <Section title="Form actions" id="form-actions">
        <ul>
          <li>
            <span>
              <strong>Start (the default)</strong>: buttons at the inline start, primary first. For forms that read top to bottom on the
              page.
            </span>
          </li>
          <li>
            <span><strong>End</strong>: buttons at the inline end with the primary last, the dialog and drawer convention.</span>
          </li>
          <li>
            <span>
              <strong>Between</strong>: a secondary action such as delete at one edge and the primary at the other, so they cannot be hit
              by mistake. Give a destructive action the danger variant when it needs to stand out.
            </span>
          </li>
        </ul>
        <Example layout="block" example="field/actions" />
        <h3 className="woven-subtitle">Form actions props</h3>
        <Table kind="args" component="FormActions" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              The label receives a stable id and a for attribute pointing at the control; an existing id on the control
              is respected.
            </span>
          </li>
          <li>
            <span>
              The required asterisk is drawn in CSS from aria-required, which the field sets on the control, so
              assistive technology announces it.
            </span>
          </li>
          <li>
            <span>
              The help button is labeled "More information about {'{'}label{'}'}", opens its popover by click, touch or
              keyboard, and is skipped when the dialog focus trap picks a first control.
            </span>
          </li>
          <li>
            <span>
              The control receives aria-invalid while the status is error, aria-describedby pointing at the message
              (caller ids are kept after it), and aria-required with required.
            </span>
          </li>
          <li>
            <span>
              The active message id joins aria-describedby, so it is read when the control is focused; the error icon is
              aria-hidden and color is never the only signal.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              Horizontal fields place the label on the inline-start side, so it moves to the right under dir="rtl".
            </span>
          </li>
          <li>
            <span>
              The filter row grid and FormActions alignment are logical: end alignment sits on the left in RTL.
            </span>
          </li>
          <li>
            <span>
              The floating label is placed with logical insets and moves only vertically, so it needs no mirroring.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
