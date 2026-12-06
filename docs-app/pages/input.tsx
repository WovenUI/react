import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function InputPage() {
  return (
    <Page
      pageTitle="React Input, Textarea and Select components"
      id="input"
      title="Input, Textarea, Select"
      subtitle="Native text controls with the kit's sizes, states and addons."
      components="Input, Textarea, Select, InputGroup"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Input</code>, <code className="wu-code">Textarea</code> and{' '}
          <code className="wu-code">Select</code> are the React components for native text controls. All three wrap the
          native element and stay controlled: the value comes in through <code className="wu-code">value</code> and goes
          out through <code className="wu-code">onInput</code> or <code className="wu-code">onChange</code> as a plain
          value, not a DOM event. Attributes spread onto the native element, so id, name and aria attributes pass
          straight through. They render the CSS kit <code className="wu-code">wu-input</code>,{' '}
          <code className="wu-code">wu-textarea</code>, <code className="wu-code">wu-select</code> and{' '}
          <code className="wu-code">wu-input-group</code>. Wrap any of them in Field for a label, hint and error.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>
              Three kit sizes (sm, default, lg) on input and select; xs renders sm. Textarea and input group have no
              sizes.
            </span>
          </li>
          <li>
            <span>
              Status error, warning or success; only error is styled, through aria-invalid. Disabled and readonly.
            </span>
          </li>
          <li>
            <span>Prefix and suffix glyphs; a clear button that is always reachable by keyboard.</span>
          </li>
          <li>
            <span>Numeric, phone, email and URL inputs stay left to right inside an RTL page.</span>
          </li>
          <li>
            <span>Textarea that grows with its content, with a resize control.</span>
          </li>
          <li>
            <span>Select accepts strings or value/label objects and renders a disabled placeholder option.</span>
          </li>
          <li>
            <span>InputGroup adds prepend and append addons around any control.</span>
          </li>
        </ul>
      </Section>
      <Section title="Input: value and events" id="input-value">
        <Example
          title="Controlled value"
          note="The onInput callback fires on every keystroke with the string first. Store it and pass it back as value; the input never keeps its own state."
          layout="stack"
          example="input/controlled"
        />
        <Example
          title="Change event"
          note="The onChange callback fires on blur or Enter, once per committed value. Use it for lookups and validation that should not run per keystroke."
          layout="stack"
          example="input/change"
        />
        <Example
          title="Clearable"
          note="A labeled kit wu-input-clear button appears whenever there is a value, never hover-gated, so keyboard and touch users can reach it. It calls onInput with an empty string, then onClear, and moves focus back to the input."
          layout="stack"
          example="input/clearable"
        />
      </Section>
      <Section title="Input: icons" id="input-icons">
        <Example
          title="Prefix icon"
          note="A glyph inside the field at the start, for search and lookup fields."
          layout="stack"
          example="input/prefix"
        />
        <Example
          title="Suffix"
          note="A glyph or unit at the end. It gives way to the clear button while the field is clearable and non-empty."
          layout="stack"
          example="input/suffix"
        />
      </Section>
      <Section title="Input: sizes" id="input-sizes">
        <ul>
          <li>
            <span>
              <strong>Small (sm)</strong>: toolbars, table filters and the search box inside a dropdown menu. The xs size renders the
              same.
            </span>
          </li>
          <li>
            <span><strong>Default</strong>: forms and dialogs.</span>
          </li>
          <li>
            <span>
              <strong>Large (lg)</strong>: hero forms and sign-in screens where the field is the focus. The xl size renders the same.
            </span>
          </li>
        </ul>
        <Example layout="stack" example="input/sizes" />
      </Section>
      <Section title="Input: states" id="input-states">
        <Example
          title="Invalid"
          note="The invalid prop (or status error) sets aria-invalid, which the kit styles with a danger border. Pair it with the error text on Field so the reason is visible and announced."
          layout="stack"
          example="input/invalid"
        />
        <Example
          title="Valid"
          note="The valid prop (or status success) sets data-wu-status success for scripts and tests. The kit styles only the error state, so there is no green border. Ignored while invalid is set."
          layout="stack"
          example="input/valid"
        />
        <Example
          title="Disabled"
          note="The value cannot change and is not submitted with the form; the clear button is hidden."
          layout="stack"
          example="input/disabled"
        />
        <Example
          title="Read only"
          note="The value cannot change but stays focusable and copyable, for generated ids and references."
          layout="stack"
          example="input/readonly"
        />
        <Example
          title="Max length"
          note="Native maxlength stops typing at the limit; show the limit in the hint."
          layout="stack"
          example="input/maxlength"
        />
      </Section>
      <Section title="Input: left to right types" id="input-ltr">
        <p className="woven-note">
          Switch the page to RTL: these four types keep dir="ltr" because their content is data, not prose.
        </p>
        <ul>
          <li>
            <span>
              <strong>Phone (tel)</strong>: numbers keep their digit order and plus sign. Pair it with inputmode tel for the phone
              keypad.
            </span>
          </li>
          <li>
            <span><strong>Number</strong>: the digits and the stepper stay left to right.</span>
          </li>
          <li>
            <span><strong>Email</strong>: addresses read as Latin text.</span>
          </li>
          <li>
            <span><strong>URL</strong>: links stay left to right too.</span>
          </li>
        </ul>
        <Example layout="stack" example="input/ltr-types" />
        <h3 className="woven-subtitle">Input props</h3>
        <Table kind="args" component="Input" />
        <h3 className="woven-subtitle">Input callbacks</h3>
        <Table kind="callbacks" component="Input" />
      </Section>
      <Section title="Textarea" id="textarea">
        <Example
          title="Controlled"
          note="Same contract as Input. The kit textarea starts at three lines and grows with its content, so rows only sets the height in browsers without field-sizing support."
          layout="stack"
          example="input/textarea"
        />
        <h3 className="woven-subtitle">Resize</h3>
        <ul>
          <li>
            <span><strong>None</strong>: fixed size, for a note field inside a tight dialog.</span>
          </li>
          <li>
            <span><strong>Vertical</strong>: the user can grow it downward only, the usual choice in forms.</span>
          </li>
          <li>
            <span><strong>Horizontal</strong>: width only; rare, for a code snippet field.</span>
          </li>
          <li>
            <span><strong>Both</strong>: free resize, for a large editor.</span>
          </li>
        </ul>
        <Example layout="stack" example="input/textarea-resize" />
        <Example
          title="Invalid"
          note="Sets aria-invalid, shown with the kit danger border, as on Input."
          layout="stack"
          example="input/textarea-invalid"
        />
        <Example
          title="Disabled"
          note="Not editable and not submitted."
          layout="stack"
          example="input/textarea-disabled"
        />
        <Example
          title="Read only"
          note="Selectable and copyable, not editable."
          layout="stack"
          example="input/textarea-readonly"
        />
        <Example
          title="Max length"
          note="Native maxlength for notes with a storage limit."
          layout="stack"
          example="input/textarea-maxlength"
        />
        <h3 className="woven-subtitle">Textarea props</h3>
        <Table kind="args" component="Textarea" />
        <h3 className="woven-subtitle">Textarea callbacks</h3>
        <Table kind="callbacks" component="Textarea" />
      </Section>
      <Section title="Select" id="select">
        <Example
          title="Object options"
          note="Objects with value and label, the selected one matched by value. The native select is right for short, static lists; for search or groups use Dropdown."
          layout="stack"
          example="input/select-objects"
        />
        <Example
          title="String options with placeholder"
          note="Plain strings serve as both value and label. The placeholder renders as a disabled first option, selected until something matches."
          layout="stack"
          example="input/select-strings"
        />
        <Example
          title="Sizes"
          note="Small (sm) matches sm inputs in toolbars and filter rows, and xs renders the same; large (lg) matches lg inputs in hero forms."
          layout="stack"
          example="input/select-sizes"
        />
        <Example
          title="Disabled"
          note="Not changeable and not submitted."
          layout="stack"
          example="input/select-disabled"
        />
        <h3 className="woven-subtitle">Select props</h3>
        <Table kind="args" component="Select" />
        <h3 className="woven-subtitle">Select callbacks</h3>
        <Table kind="callbacks" component="Select" />
      </Section>
      <Section title="Input group" id="input-group">
        <Example
          title="Prepend"
          note="Fixed text before the control, for a protocol or a country code the user does not type."
          layout="stack"
          example="input/prepend"
        />
        <Example
          title="Append"
          note="A unit after the control, so the value stays a plain number."
          layout="stack"
          example="input/append"
        />
        <Example
          title="Both"
          note="Currency before, decimals after; the input between stays controlled as usual."
          layout="stack"
          example="input/group-both"
        />
        <Example
          title="Sizes"
          note="The kit input group has no sizes: size the control inside and the addons stretch to the row height."
          layout="stack"
          example="input/group-sizes"
        />
        <h3 className="woven-subtitle">Input group props</h3>
        <Table kind="args" component="InputGroup" />
        <h3 className="woven-subtitle">Input group blocks</h3>
        <Table kind="blocks" component="InputGroup" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              Invalid state sets aria-invalid="true" on the native element; the CSS kit styles that attribute.
            </span>
          </li>
          <li>
            <span>
              The clear button is a labeled native button ("Clear input") and is never hover-gated, so keyboard and
              touch users can reach it. Clearing moves focus back to the input.
            </span>
          </li>
          <li>
            <span>
              Every control needs a name. Wrap it in Field for a linked label, hint and error, or pass aria-label, which
              lands on the native element, as the demos on this page do. A placeholder is not a label.
            </span>
          </li>
          <li>
            <span>Prefix and suffix glyphs are aria-hidden.</span>
          </li>
          <li>
            <span>
              Addon text in an input group is visible text; include units in the label if the addon carries meaning.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              Inputs of type tel, number, email and url set dir="ltr" so digits and addresses read correctly inside an
              RTL page.
            </span>
          </li>
          <li>
            <span>
              Prefix, suffix, clear button and group addons use inline insets and paddings, so they swap sides with the
              reading direction.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
