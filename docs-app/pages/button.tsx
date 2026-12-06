import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function ButtonPage() {
  return (
    <Page
      pageTitle="React Button component"
      id="button"
      title="Button"
      subtitle="Triggers an action, submits a form, or links to a page."
      components="Button, BtnGroup, SplitButton"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Button</code> is the React component for the CSS kit button. One component renders a
          native button or an anchor depending on the props, and both share the same inner layout so they cannot drift
          apart. Loading folds into the icon slot and implies disabled. Pick the variant by what the action means, the
          size by the density of its surroundings.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>
              Renders the CSS kit wu-btn: default, brand, danger, quiet and link looks, a subtle tint for brand and
              danger, sm and lg sizes.
            </span>
          </li>
          <li>
            <span>Icon at the start or end; Phosphor names or literal glyphs.</span>
          </li>
          <li>
            <span>Square and circle icon-only shapes that drop the label.</span>
          </li>
          <li>
            <span>Loading shows a kit spinner, sets aria-busy and disables the control.</span>
          </li>
          <li>
            <span>Href mode renders an anchor with the same classes; a router link takes the same classes.</span>
          </li>
          <li>
            <span>BtnGroup joins buttons, attached or spaced.</span>
          </li>
        </ul>
      </Section>
      <Section title="Variants" id="variants">
        <ul>
          <li>
            <span>
              <strong>Default (no variant)</strong>: the kit base button. Everything that is not the main action: cancel, back, filters,
              secondary tools.
            </span>
          </li>
          <li>
            <span>
              <strong>Brand</strong>: the one main action of a view, such as save, submit or create. Keep a single brand button per
              region so the eye has one target.
            </span>
          </li>
          <li>
            <span>
              <strong>Danger</strong>: destructive or irreversible, such as delete, revoke or cancel a lease. Pair it with a confirm
              dialog for anything that cannot be undone.
            </span>
          </li>
          <li>
            <span>
              <strong>Ghost</strong>: the kit quiet look, no fill or border until hover. For toolbars, table rows and icon buttons where
              a solid button would be noise.
            </span>
          </li>
          <li>
            <span>
              <strong>Link</strong>: looks like inline text and keeps the control height. For low-emphasis actions inside sentences,
              footers and empty states.
            </span>
          </li>
          <li>
            <span>
              The secondary variant is kept for older callers and renders the default look, as do success, warning and
              info, which have no kit button.
            </span>
          </li>
        </ul>
        <Example example="button/variants" />
        <Example
          title="Subtle"
          note="The subtle prop adds the kit subtle modifier: with brand or danger it gives a tinted fill and border that turns solid on hover. Use it for a second action of the same role beside a solid one."
          example="button/subtle"
        />
      </Section>
      <Section title="Sizes" id="sizes">
        <ul>
          <li>
            <span>
              <strong>Small (sm)</strong>: compact controls beside inputs, in card footers and table rows. The xs size also renders
              small.
            </span>
          </li>
          <li>
            <span><strong>Default (md)</strong>: forms, dialogs and page actions.</span>
          </li>
          <li>
            <span>
              <strong>Large (lg)</strong>: hero and empty-state actions where the button is the point of the screen. The xl size also
              renders large.
            </span>
          </li>
        </ul>
        <Example example="button/sizes" />
      </Section>
      <Section title="Shapes" id="shapes">
        <p className="woven-note">Both shapes are icon-only and drop the label, so aria-label carries the name.</p>
        <ul>
          <li>
            <span>
              <strong>Square</strong>: same height as a text button, square corners. For toolbar and table-row actions that line up with
              text buttons.
            </span>
          </li>
          <li>
            <span>
              <strong>Circle</strong>: fully round. For floating or standalone controls such as close, dismiss and avatar actions.
            </span>
          </li>
        </ul>
        <Example example="button/shapes" />
      </Section>
      <Section title="Icons" id="icons">
        <Example
          title="Icon before the label"
          note="A lowercase kebab-case name is a Phosphor icon. Lead with an icon when the glyph is recognized faster than the word: add, search, filter."
          example="button/icon-start"
        />
        <Example
          title="Icon after the label"
          note="iconPosition end suits forward motion: next, continue, open in new tab. Directional icons mirror under RTL automatically."
          example="button/icon-end"
        />
        <Example
          title="Literal glyph"
          note="Anything that is not a kebab-case name renders as text in the icon slot. Use it for a character that has no icon, or in a fixture that must not load the font."
          example="button/glyph"
        />
        <Example
          title="Custom icon node"
          note="A node passed as icon replaces the built-in icon entirely, so a host can pass its own SVG or icon component instead of a Phosphor name; the label moves into the children. A string icon keeps working as before."
          example="button/icon-slot"
        />
        <Example
          title="Loading still wins over the icon node"
          note="An icon node never replaces the spinner. While loading is set the button shows its spinner and stays disabled, so a caller's icon cannot hide the busy state."
          example="button/icon-slot-loading"
        />
      </Section>
      <Section title="States" id="states">
        <Example
          title="Disabled"
          note="Sets the real disabled attribute and drops onClick. Use it when the action is impossible right now; explain why nearby, because a disabled button receives no tooltip on its own."
          example="button/disabled"
        />
        <Example
          title="Loading"
          note="The icon slot becomes a kit spinner, aria-busy is set and the button disables itself, so a double submit is impossible. Swap the label to the in-progress verb while it runs."
          example="button/loading"
        />
        <Example
          title="Active"
          note="The active prop sets aria-pressed, which the kit styles as pressed. For toggles and the selected member of an attached group. Leave it unset on plain buttons so they carry no toggle state."
          example="button/active"
        />
        <Example
          title="Block"
          note="Full width of its container through the core w-full utility, for mobile forms and stacked dialog footers. The block prop adds the same class."
          layout="block"
          example="button/block"
        />
      </Section>
      <Section title="Split button" id="split-button">
        <Example
          title="Primary action with a menu"
          note="SplitButton joins one primary action to a caret that opens a menu of related actions, on the kit attached group and caret modifier. The primary stays a plain button: Enter and Space on it never open the menu. The menu prop is a function that receives close; wrap the items in a role group and give each wu-dropdown-item a role of menuitem. variant applies to both halves and defaults to subtle; menuLabel names the caret for screen readers."
          example="button/split"
        />
      </Section>
      <Section title="Modes" id="modes">
        <Example
          title="Submit"
          note="type submit inside a form triggers the form's submit handler on click and on Enter in any field. Every other button defaults to type button so it never submits by accident."
          example="button/submit"
        />
        <Example
          title="Route"
          note="Button has no route mode, because the kit has no router. Give the router's own link the button classes, so navigation stays a real link: hover shows the URL, middle-click opens a tab."
          example="button/route"
        />
        <Example
          title="Href"
          note="href renders an anchor for external or in-page links that are outside the router."
          example="button/href"
        />
      </Section>
      <Section title="Button group" id="group">
        <Example
          title="Spaced"
          note="A row of related buttons with a consistent gap. Use it for independent actions that belong together, such as export and print."
          example="button/group-spaced"
        />
        <Example
          title="Attached"
          note="Shared borders make one segmented bar. Use it for mutually exclusive choices and mark the current one with active; for a value-setting control prefer Segmented."
          example="button/group-attached"
        />
        <Example
          title="Attached icon pair"
          note="Two square icon buttons joined into a stepper. The caret icons mirror under RTL so previous always points backwards in reading order."
          example="button/group-icons"
        />
      </Section>
      <Section title="Props" id="props">
        <h3 className="woven-subtitle">Button</h3>
        <Table kind="args" component="Button" />
        <h3 className="woven-subtitle">BtnGroup</h3>
        <Table kind="args" component="BtnGroup" />
      </Section>
      <Section title="Callbacks" id="callbacks">
        <Table kind="callbacks" component="Button" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="Button" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              Button mode renders a native button with an explicit type; disabled and loading set the real disabled
              attribute.
            </span>
          </li>
          <li>
            <span>
              Icons are aria-hidden. Square and circle shapes drop the label, so pass aria-label for the accessible
              name.
            </span>
          </li>
          <li>
            <span>
              A tooltip on a disabled button never fires because disabled buttons receive no pointer events; wrap the
              button in a span carrying data-tooltip.
            </span>
          </li>
          <li>
            <span>Keyboard focus shows the kit focus ring; it is never removed without a replacement.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>Icon spacing uses inline margins, so start and end positions mirror with the reading direction.</span>
          </li>
          <li>
            <span>
              Phosphor icons named left or right (caret-left, arrow-right) are mirrored automatically under dir="rtl".
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
