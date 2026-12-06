import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

const OPTION_ROWS = [
  {
    name: 'value',
    type: 'any',
    default: '',
    description: 'Reported to onSelect. A plain string option is both value and label.',
  },
  { name: 'label', type: 'string', default: 'value', description: 'Visible text; also what the search matches.' },
  { name: 'group', type: 'string', default: '', description: 'Group heading; grouped options are kept contiguous.' },
  { name: 'icon', type: 'string', default: '', description: 'Glyph before the label.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Rendered but not selectable.' },
  { name: 'danger', type: 'boolean', default: 'false', description: 'Red text for destructive actions.' },
  {
    name: 'separator',
    type: 'boolean',
    default: 'false',
    description: 'Renders a divider instead of an item; only in flat, unfiltered menus.',
  },
];

export default function DropdownPage() {
  return (
    <Page
      pageTitle="React Dropdown component"
      id="dropdown"
      title="Dropdown"
      subtitle="Select-like menu with groups, search, keyboard navigation, remote options and creation."
      components="Dropdown, Autocomplete"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Dropdown</code> is the React component for picking one value from a list or opening
          an action menu. The default trigger is a <code className="wu-code">button.wu-select</code> with the kit select
          look; its menu is the kit <code className="wu-code">wu-autocomplete-list</code>. A custom trigger gets the kit{' '}
          <code className="wu-code">wu-dropdown</code> action menu instead. The menu renders into a{' '}
          <code className="wu-code">wu-layer</code> resolved by the layer service when it opens: the layer of the
          nearest open dialog that contains the trigger, else the body layer, so no ancestor can clip it and it stays
          usable inside a modal or drawer. It is mounted only while open, positioned by the anchor hook against the
          trigger, flips when the preferred side does not fit, follows scroll and resize, and dismisses on an outside
          click or once the trigger leaves the viewport. The kit script is not loaded; the component owns open state and
          aria-expanded itself.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Grouped options kept contiguous so keyboard order matches visual order.</span>
          </li>
          <li>
            <span>Type-to-filter search that appears automatically past eight options.</span>
          </li>
          <li>
            <span>
              Arrow, Enter, Escape and Tab handling; arrows skip disabled options, and Escape stops at the menu so a
              drawer underneath stays open.
            </span>
          </li>
          <li>
            <span>
              Filterable combobox mode, remote search with debounce and stale-result protection, create-on-the-fly.
            </span>
          </li>
          <li>
            <span>
              Icons, danger items, disabled items and separators; a custom trigger and a menu prop for your own items.
            </span>
          </li>
          <li>
            <span>onOpen callback to load what the menu shows.</span>
          </li>
          <li>
            <span>After a pick focus returns to the trigger, or stays on the filter input.</span>
          </li>
        </ul>
      </Section>
      <Section title="Options and value" id="value">
        <Example
          title="Controlled, grouped, searchable"
          note="Ten grouped options: the in-menu search appears because the count passes the threshold of eight. value and onSelect keep the selection in the demo's own state."
          example="dropdown/controlled"
        />
        <Example
          title="Uncontrolled"
          note="Without value the dropdown remembers its own pick after the first select. onSelect still fires, so a page can react without owning the state."
          example="dropdown/uncontrolled"
        />
        <Example
          title="String options"
          note="Plain strings are both value and label. Three options stay under the search threshold, so the menu is a simple list."
          example="dropdown/strings"
        />
        <Example
          title="Icons and a disabled option"
          note="Objects may carry an icon glyph before the label; a disabled option is shown but cannot be picked or highlighted."
          example="dropdown/icons"
        />
        <h3 className="woven-subtitle">Option shape</h3>
        <Table kind="args" rows={OPTION_ROWS} />
      </Section>
      <Section title="Search" id="search">
        <Example
          title="Search suppressed"
          note="searchable false hides the in-menu search even past the threshold, for action menus where typing makes no sense."
          example="dropdown/searchable-off"
        />
        <Example
          title="Threshold and placeholder"
          note="searchThreshold lowers the count at which the search appears; searchPlaceholder labels it. For short lists whose labels are long."
          example="dropdown/threshold"
        />
      </Section>
      <Section title="Placement" id="placement">
        <p className="woven-note">
          Without <code className="wu-code">placement</code> the menu opens below, its start edge on the trigger's start
          edge. <code className="wu-code">end</code> hangs it from the trigger's end edge, for a control at the end of a
          toolbar, so the menu stays on screen. <code className="wu-code">up</code> prefers the space above, for
          controls near the bottom of a page or a drawer footer; it still flips down when there is no room.
        </p>
        <Example example="dropdown/placement" />
      </Section>
      <Section title="Alignment" id="alignment">
        <p className="woven-note">
          <code className="wu-code">align</code> sets where the trigger text sits, and any of the three makes the menu
          at least as wide as the trigger. start reads like a select and is the form to use inside a Field; center
          centers the label while the options keep their own alignment; end suits a control at the end of a toolbar.
        </p>
        <Example layout="stack" example="dropdown/align" />
        <Example
          title="Options alignment"
          note="optionsAlign aligns the text inside the menu independently of the trigger."
          layout="stack"
          example="dropdown/options-align"
        />
      </Section>
      <Section title="Trigger" id="trigger">
        <Example
          title="Disabled"
          note="The trigger renders disabled and the menu never opens."
          example="dropdown/disabled"
        />
        <Example
          title="Size"
          note="size forwards to the trigger button or the filter input, so the dropdown matches neighboring sm controls."
          example="dropdown/size"
        />
        <Example
          title="Custom trigger, action menu"
          note="The trigger prop is a function that receives toggle and isOpen, for any control. Separators, a disabled item and a danger item make a row action menu."
          example="dropdown/trigger"
        />
        <Example
          title="Menu prop and onOpen"
          note="With a trigger, the menu prop replaces the options with your own items inside the kit wu-dropdown menu; as a function it receives close. Give each item wu-dropdown-item and role menuitem or menuitemradio; arrow keys move between them, and a click on one closes the menu after the item's own handlers, so a router link still navigates. onOpen fires each time the menu opens, the place to load what it shows."
          example="dropdown/menu-block"
        />
      </Section>
      <Section title="Combobox modes" id="combobox">
        <Example
          title="Filterable"
          note="The trigger becomes an input; typing filters the options and clearing it calls onClear. For long static lists such as countries."
          layout="stack"
          example="dropdown/filterable"
        />
        <Example
          title="Remote search"
          note="remote takes options from onSearch after minChars and a debounce; promptText and emptyText label the empty menu, selectedLabel shows a value the options no longer contain. The demo resolves after a short delay; a real page fetches."
          layout="stack"
          example="dropdown/remote"
        />
        <Example
          title="Create on the fly"
          note="allowCreate offers an Add row for a term that matches no option; onCreate returns the new option and it becomes the selection."
          layout="stack"
          example="dropdown/create"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="Dropdown" />
      </Section>
      <Section title="Callbacks" id="callbacks">
        <Table kind="callbacks" component="Dropdown" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="Dropdown" />
      </Section>
      <Section title="Autocomplete" id="autocomplete">
        <p className="woven-note">
          <code>Autocomplete</code> is a filterable Dropdown over records. It maps each record to{' '}
          <code>
            {'{'} value: record.id, label: record[labelKey] {'}'}
          </code>{' '}
          and reports the full record on select. Pass <code>options</code> to filter a preloaded list locally, or{' '}
          <code>onSearch</code> to fetch matches; the host owns transport.
        </p>
        <Example
          title="Local records"
          note="Preloaded records filtered as you type; the selected name stays in the input."
          layout="stack"
          example="dropdown/autocomplete-local"
        />
        <Example
          title="Remote search with create"
          note="onSearch resolves records after two characters; onCreate adds an Add row for a name that matches nothing and selects the new record."
          layout="stack"
          example="dropdown/autocomplete-remote"
        />
        <h3 className="woven-subtitle">Autocomplete props</h3>
        <Table kind="args" component="Autocomplete" />
        <h3 className="woven-subtitle">Autocomplete callbacks</h3>
        <Table kind="callbacks" component="Autocomplete" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              The default trigger is a button with aria-haspopup="listbox" and aria-expanded. Without an in-menu search
              it takes role="combobox", which takes no name from its text, so pass ariaLabel. The menu is a kit
              wu-autocomplete-list with role="option" items; aria-selected marks the highlighted option and aria-checked
              plus a check mark the current value. A custom trigger renders a kit wu-dropdown action menu with
              role="menuitem" items.
            </span>
          </li>
          <li>
            <span>
              Filterable mode renders role="combobox" with aria-expanded, aria-controls and aria-autocomplete="list".
            </span>
          </li>
          <li>
            <span>
              Arrow keys move the highlight and skip disabled options; ArrowUp with nothing highlighted lands on the
              last option. Enter picks, Escape and Tab close. After a pick focus returns to the trigger, or stays on the
              filter input. Escape is prevented and stopped at the menu, so a dialog underneath stays open.
            </span>
          </li>
          <li>
            <span>
              The highlighted option's id is set as aria-activedescendant on the trigger, the filter input or the
              in-menu search.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>Placement is logical: start and end are resolved against the trigger's computed direction.</span>
          </li>
          <li>
            <span>Verify with the RTL switch: the menu's edge alignment and the select arrow swap sides.</span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
