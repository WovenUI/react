import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

const COLUMN_SHAPE = [
  { name: 'name', type: 'string', default: '', description: 'Header text and the label in the Columns menu.' },
  {
    name: 'valuePath',
    type: 'string',
    default: '',
    description:
      'Property read from the row; dotted paths such as company.name work. Also the cell.key the children function receives and the key in the layout store.',
  },
  {
    name: 'width',
    type: 'number',
    default: '',
    description: 'Initial width in px. User resizes are saved under tableId.',
  },
  { name: 'minWidth', type: 'number', default: '', description: 'Lower bound for resizing.' },
  {
    name: 'isFixed',
    type: '"left" | "right"',
    default: '',
    description:
      'Pins the column to the reading start (left) or end (right), only when pinColumns is set. Pinned columns cannot be reordered or hidden.',
  },
  {
    name: 'isSortable',
    type: 'boolean',
    default: 'true',
    description: 'Set false to keep a column out of sorting (actions columns).',
  },
  { name: 'isResizable', type: 'boolean', default: 'true', description: 'Set false to lock the width.' },
  {
    name: 'numeric',
    type: 'boolean',
    default: 'false',
    description:
      'Money, counts and percentages; dates stay start-aligned. Header, cells and the number editor align to the logical end with tabular figures (kit wu-table-num on th and td).',
  },
  {
    name: 'editable',
    type: '"text" | "number" | "select" | "search"',
    default: '',
    description: 'Editor opened by double-click when onCellEdit is set.',
  },
  {
    name: 'options',
    type: 'array',
    default: '',
    description: 'Choices for a select editor; strings or value/label objects.',
  },
  {
    name: 'onSearch',
    type: 'function',
    default: '',
    description: 'async (term) => items, for a search editor (Autocomplete). The host owns transport.',
  },
  {
    name: 'labelKey',
    type: 'string',
    default: '"name"',
    description: 'Property of a search result, and of an object cell value, shown as the label.',
  },
];

const CELL_BLOCK = [
  { name: 'cell.key', description: 'The column valuePath.' },
  { name: 'cell.value', description: 'The value read at valuePath.' },
  { name: 'cell.row', description: 'The whole row object.' },
  { name: 'cell.depth', description: 'Nesting depth in a tree table; 0 at the top level.' },
  { name: 'cell.hasChildren', description: 'True on a parent row that can collapse.' },
  { name: 'cell.isCollapsed', description: 'True while a parent row is collapsed.' },
];

const EDITING = [
  {
    name: 'Open',
    description:
      'Double-click a cell whose column declares editable. The editor takes focus after one timer so a filter input can open its menu on focus.',
  },
  {
    name: 'Commit',
    description: 'Text and number: Enter, Tab or blur. Select and search: picking an option commits at once.',
  },
  { name: 'Cancel', description: 'Escape. Blur also cancels a select or search editor that had no pick.' },
  {
    name: 'Tab',
    description:
      'Walks to the next editable cell in reading order and continues on the next row; Shift+Tab walks back.',
  },
  { name: 'Numbers', description: 'An empty number commits null; a non-numeric draft is ignored.' },
  { name: 'Row click', description: 'Row-click selection is switched off while the table is editable.' },
];

const CLASSES = [
  {
    name: 'data-table-shell',
    description: 'Root wrapper carrying the resolved dir; the Options toolbar sits inside it.',
  },
  {
    name: 'data-table',
    description:
      'The table wrapper: outer outline without column lines. Its scroller gets wu-table-scroll and its table wu-table.',
  },
  {
    name: 'data-table--tree / --row-click / --sticky-header / --stacked',
    description: 'State classes for the tree indent, pointer cursor, the bounded scroller height and the frameless card rows.',
  },
  {
    name: 'wu-table.hover / sticky-header / stacked',
    description: 'Kit modifiers set from hoverable, stickyHeader and stacked.',
  },
  {
    name: 'wu-table-label / wu-table-actions',
    description:
      'Column name before a dispatched cell value, shown only in stacked rows; wrapper for row action buttons, moved to the card first line.',
  },
  {
    name: 'th.wu-table-num / td.wu-table-num',
    description: 'Set from the numeric column option: end alignment and tabular figures.',
  },
  {
    name: 'wu-table-select',
    description: 'The checkbox column; a checked box tints its row with the kit selected look.',
  },
  {
    name: 'wu-table-sort / aria-sort',
    description: 'Sort button in a sortable header; the sorted header carries aria-sort.',
  },
  { name: 'wu-table-expand', description: 'The collapse toggle of a parent row in a tree, with aria-expanded.' },
  { name: 'tr[data-wu-child]', description: 'Nested row background in a tree.' },
];

const TEST_HOOKS = [
  { name: 'data-test-wu-data-table', description: 'The data-table-shell root.' },
  { name: 'data-test-wu-data-table-row={id}', description: 'Every body row, keyed by the row id.' },
  {
    name: 'data-test-wu-data-table-options',
    description:
      'The Options button; data-test-wu-data-table-columns wraps the toggles and data-test-wu-data-table-column-toggle={key} marks each.',
  },
  { name: 'data-test-wu-data-table-reset', description: 'Reset columns button.' },
  { name: 'data-test-wu-data-table-select-all / -select-row', description: 'Header and row checkboxes.' },
  { name: 'data-test-wu-data-table-editor={key}', description: 'The open cell editor wrapper.' },
  { name: 'data-test-wu-data-table-sort={valuePath}', description: 'Sort button in a sortable header.' },
  {
    name: 'data-test-wu-data-table-grab={key} / -row-grab={id}',
    description: 'Grab buttons for column and row moves.',
  },
  { name: 'data-test-wu-data-table-resize={key}', description: 'Column resize handle.' },
  { name: 'data-test-wu-data-table-expand={id}', description: 'Collapse toggle of a parent row in a tree.' },
];

const RAW_CLASSES = [
  {
    name: 'wu-table-scroll',
    description:
      'Scroll region for a wide table with scroll shadows; give it tabindex="0", role="region" and an aria-label.',
  },
  { name: 'wu-table', description: 'Full-width table; header, row lines and a summary row from tfoot.' },
  {
    name: 'wu-table.sm / striped / hover / bordered / sticky-header / stacked',
    description: 'Tighter cells, row stripes, row hover, cell borders, a sticky header and card rows below sm.',
  },
  {
    name: 'wu-table-num',
    description:
      'End alignment plus tabular figures for money, counts and percentages. Date columns stay start-aligned.',
  },
  {
    name: 'wu-table-sort with aria-sort on the th',
    description: 'Sort button with arrows; one arrow shows the sorted direction.',
  },
  { name: 'wu-table-select / wu-table-truncate', description: 'Checkbox column; one-line cell with an ellipsis.' },
];

export default function TablePage() {
  return (
    <Page
      pageTitle="React table"
      id="table"
      title="Table"
      subtitle="DataTable, the TanStack Table wrapper with the kit's table look: pinning, reorder, sort, column options, selection, trees and inline editing."
      components="DataTable, wu-table"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">DataTable</code> is the React component of the WovenUI React kit for data tables,
          built on TanStack Table, which holds the sort, order, pin, size, visibility and expand state. It renders the
          kit's <code className="wu-code">wu-table</code> look, persists layout per user, and takes a children function
          for the cells so pages decide how each value renders. Every option below is switched on by a prop; a table
          with only columns and rows is a plain list.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>
              Pinned first and last columns, drag reorder, resize, and a Columns menu with per-user persistence.
            </span>
          </li>
          <li>
            <span>Client-side sort on the loaded rows with a server hook.</span>
          </li>
          <li>
            <span>
              Checkbox selection with a tri-state header, optional row-click selection, and a row click callback.
            </span>
          </li>
          <li>
            <span>Tree rows with collapse toggles and depth in the cell the children function receives.</span>
          </li>
          <li>
            <span>Double-click cell editing with text, number, select and search editors.</span>
          </li>
          <li>
            <span>Card rows on phones, opt-in with stacked.</span>
          </li>
          <li>
            <span>RTL in reading order, per table or from the page direction.</span>
          </li>
        </ul>
      </Section>
      <Section title="Setup for list pages" id="rules">
        <p className="woven-note">A recommended setup for the record lists of an app.</p>
        <ul>
          <li>
            <span>
              Pass pinColumns, reorderable, sortable, showOptions and a tableId, so every list offers the same Options
              menu and remembers its layout.
            </span>
          </li>
          <li>
            <span>Pin the first column and the Actions column, and set isSortable to false on Actions.</span>
          </li>
          <li>
            <span>Add checkbox selection and inline editing only to the lists that need them.</span>
          </li>
          <li>
            <span>Page long lists on the server and put Pagination under the table.</span>
          </li>
        </ul>
      </Section>
      <Section title="Columns and rows" id="columns">
        <Example
          title="Plain table"
          note="Columns name the header and the value path; rows carry a unique id. Dotted paths such as company.name read nested values. Choose this when a page only lists records."
          layout="block"
          example="table/basic"
        />
        <Example
          title="The children function"
          note="Branch on cell.key to render links, chips or buttons; cell.row gives the whole record. The core flex and gap-1 utilities lay tag cells out in a row."
          layout="block"
          example="table/cell-block"
        />
        <h3 className="woven-subtitle">Column shape</h3>
        <Table kind="args" rows={COLUMN_SHAPE} />
        <h3 className="woven-subtitle">Cell fields</h3>
        <Table kind="classes" rows={CELL_BLOCK} />
      </Section>
      <Section title="Layout options" id="layout">
        <Example
          title="Pinned columns"
          note="pinColumns honors isFixed on the column: left keeps the identity column in view while the rest scroll, right keeps actions reachable. Pinned columns cannot be hidden or moved. Scroll the table sideways to see it."
          layout="block"
          example="table/pinned"
        />
        <Example
          title="Reorderable"
          note="Drag a header's grab button to move the column, or press the arrow keys on it; pinned columns stay put. Use it on wide lists where users compare different fields."
          layout="block"
          example="table/reorderable"
        />
        <Example
          title="Column options"
          note="showOptions adds the Options button with a Columns menu of the non-pinned columns. Without a tableId the choice lasts for the page visit only."
          layout="block"
          example="table/options"
        />
        <Example
          title="Persisted layout"
          note="tableId stores order, hidden columns and widths per user through useWovenStorage and adds Reset columns to the menu. Reorder, hide or resize something, reload the page, and the layout is back."
          layout="block"
          example="table/persisted"
        />
        <Example
          title="Card rows"
          note="stacked turns each row into a card below the sm breakpoint; narrow the window to see it. The first column is the card title, each dispatched cell prints its column name as a label, an Actions cell wrapped in wu-table-actions moves to the first line, and wider screens keep the table."
          layout="block"
          example="table/stacked"
        />
      </Section>
      <Section title="Sorting" id="sorting">
        <Example
          title="Client-side sort"
          note="sortable turns headers into sort toggles on the loaded rows: ascending, then descending, then cleared. It sorts the raw field, so a formatted cell still orders by its value. Use onSort to sort on the server for paged lists."
          layout="block"
          example="table/sortable"
        />
      </Section>
      <Section title="Selection and row click" id="selection">
        <Example
          title="Checkbox selection"
          note="Passing onSelect adds a pinned checkbox column. The header checkbox selects or clears the loaded rows and shows the indeterminate state for a partial selection; rows already selected on other pages are kept."
          layout="block"
          example="table/selection"
        />
        <Example
          title="Select on row click"
          note="selectOnRowClick toggles the row from anywhere in it, except on controls. Choose it for bulk-action lists; it is ignored while the table is editable."
          layout="block"
          example="table/row-click-select"
        />
        <Example
          title="Row click callback"
          note="onRowClick opens a detail or navigates. Clicks on inputs, buttons, links and editors inside the row never fire it, and selection wins when both are set."
          layout="block"
          example="table/row-click"
        />
      </Section>
      <Section title="Tree rows" id="tree">
        <Example
          title="Nested children"
          note="tree nests rows that carry a children array and gives parents a collapse caret. The children function receives depth, hasChildren and isCollapsed so a page can indent or badge parents. A row with isCollapsed: true starts closed."
          layout="block"
          example="table/tree"
        />
      </Section>
      <Section title="Inline editing" id="editing">
        <Example
          title="Every editor type"
          note="onCellEdit enables the editors declared on columns. Double-click Name for text, Units for a number, Company for a select that opens on the layer, and Owner for a search editor backed by an endpoint (it opens here; results need the API). Enter, Tab or blur commit text; picks commit at once; Escape cancels; Tab walks to the next editable cell."
          layout="block"
          example="table/editing"
        />
        <h3 className="woven-subtitle">Editing behavior</h3>
        <Table kind="classes" rows={EDITING} />
      </Section>
      <Section title="Direction" id="direction">
        <Example
          title="Per-table RTL"
          note="Under RTL the columns render in reading order, with pins and resizing mirrored: a column pinned left stays at the reading start. dir overrides the page direction for one table; without it the html dir applies."
          layout="block"
          example="table/rtl"
        />
      </Section>
      <Section title="With pagination" id="pagination">
        <Example
          title="Server-paged list"
          note="The table shows one page of rows; Pagination under it drives page and limit in the demo's own state; in an app the page loads the next slice from the server. Sorting a paged list belongs on the server through onSort."
          layout="block"
          example="table/paged"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="DataTable" />
      </Section>
      <Section title="Callbacks" id="callbacks">
        <Table kind="callbacks" component="DataTable" />
      </Section>
      <Section title="Classes and test hooks" id="classes">
        <Table kind="classes" rows={CLASSES} />
        <h3 className="woven-subtitle">Test hooks</h3>
        <Table kind="classes" rows={TEST_HOOKS} />
      </Section>
      <Section title="The look it extends" id="raw">
        <Example
          title="Raw wu-table markup"
          note="The CSS kit wu-table on a plain HTML table, for static or tiny lists that do not need DataTable. DataTable puts the same classes on its own table, so both render alike."
          layout="block"
          example="table/raw"
        />
        <Table kind="classes" rows={RAW_CLASSES} />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              DataTable renders a real table with thead and tbody; header and row checkboxes are labeled ("Select all
              rows", "Select row").
            </span>
          </li>
          <li>
            <span>
              A sortable header holds a wu-table-sort button, so sorting works from the keyboard; the sorted header
              carries aria-sort. Editing needs a pointer for the double-click, so keep an Edit action for keyboard
              users.
            </span>
          </li>
          <li>
            <span>
              The collapse toggle in a tree is a native button with aria-expanded, so it stays keyboard-operable. Grab
              buttons and resize handles work with the arrow keys.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              Columns render in reading order in RTL; isFixed left is the reading start and right the reading end, and
              resizing grows a column toward the reading end.
            </span>
          </li>
          <li>
            <span>
              The table follows the shell's dir, so cells read right to left and the tree indent uses logical
              properties.
            </span>
          </li>
          <li>
            <span>Raw wu-table alignment is logical, and the selected-row bar flips to the inline-start edge.</span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
