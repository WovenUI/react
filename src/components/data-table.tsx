'use client';

import { DragDropProvider, DragOverlay, PointerSensor, useDraggable, useDroppable } from '@dnd-kit/react';
import {
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createExpandedRowModel,
  createSortedRowModel,
  functionalUpdate,
  rowExpandingFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type Column,
  type ExpandedState,
  type Header,
  type Row,
  type SortingState,
  type Updater,
} from '@tanstack/react-table';
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type FocusEvent,
  type ForwardedRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type TouchEvent,
} from 'react';
import { createPortal, flushSync } from 'react-dom';
import { useLayer } from '../services/layer';
import { useWovenStorage } from '../services/woven-storage';
import { classNames } from '../utils/-class-names';
import {
  EDITORS,
  SELECT_KEY,
  getPath,
  moveKey,
  pinToEdges,
  placeKeys,
  type DataTableCell,
  type DataTableColumn,
  type DataTableLayout,
  type DataTableRow,
  type DataTableSort,
} from './-data-table';
import { assignRef } from './-use-native-change';
import { Checkbox } from './checkbox';
import { DataTableOptions } from './data-table-options';
import { StackedLabel } from './data-table-stacked-label';
import { Dropdown, type DropdownEntry } from './dropdown';
import { Input } from './input';

export type { DataTableCell, DataTableCellProps, DataTableColumn, DataTableRow, DataTableSort } from './-data-table';

const features = /* @__PURE__ */ tableFeatures({
  columnVisibilityFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnResizingFeature,
  rowSortingFeature,
  rowExpandingFeature,
  sortedRowModel: createSortedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime, text: sortFn_text },
});

type Features = typeof features;
type TableColumn = Column<Features, DataTableRow, unknown>;
type TableRow = Row<Features, DataTableRow>;
type Edge = 'start' | 'end' | undefined;

const SELECT_COLUMN: DataTableColumn = { name: '', valuePath: SELECT_KEY, width: 48, minWidth: 48, isResizable: false, isSortable: false };
const EDGES: Record<string, Edge> = { left: 'start', right: 'end' };
const DIRECTIONS = ['ltr', 'rtl'];
const NO_COLUMNS: DataTableColumn[] = [];
const NO_ROWS: DataTableRow[] = [];
const RESIZE_STEP = 10;
const ROW_CONTROLS = 'input, button, label, a, select, textarea, [role="separator"], .data-table__editor';

export interface DataTableProps<R extends DataTableRow = DataTableRow> extends Omit<ComponentProps<'div'>, 'children' | 'dir' | 'onSelect'> {
  columns?: DataTableColumn<R>[];
  rows?: R[];
  pinColumns?: boolean;
  reorderable?: boolean;
  sortable?: boolean;
  showOptions?: boolean;
  optionsTarget?: Element | string | null;
  optionsSize?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  tableId?: string;
  selection?: R[];
  selectOnRowClick?: boolean;
  tree?: boolean;
  dir?: 'ltr' | 'rtl' | (string & {});
  hoverable?: boolean;
  stickyHeader?: boolean;
  stacked?: boolean;
  label?: string;
  getRowClass?: ((row: R) => string | null | undefined) | string;
  onSelect?: (rows: R[]) => void;
  onRowClick?: (row: R, event: MouseEvent<HTMLTableRowElement>) => void;
  onSort?: (sorts: DataTableSort[]) => void;
  onCellEdit?: (row: R, key: string, value: unknown) => void;
  onRowReorder?: (rows: R[]) => void;
  children?: (cell: DataTableCell<R>) => ReactNode;
}

// forwardRef drops the row type parameter, so the export is typed as the generic component.
type DataTableComponent = (<R extends DataTableRow = DataTableRow>(props: DataTableProps<R>) => ReactNode) & { displayName?: string };

interface Editing {
  rowId: string;
  key: string;
}

/**
 * @component DataTable
 * Shows rows of records in columns, with optional sorting, selection, pinning, reordering, resizing, tree rows and cell editing.
 *
 * Built on TanStack Table, which holds the sort, order, pin, size, visibility and expand state;
 * the component renders the kit `wu-table` inside a `wu-table-scroll` region, and drag gestures
 * come from dnd-kit. Needs a `WovenProvider` (layout storage and the editor menus). Every row
 * needs a unique `id`: selection, editing and the row test hook match by id, not by identity.
 * Columns are objects with `name`, `valuePath` (dotted paths work), `width`, `minWidth`,
 * `isFixed` (`left` or `right`, the reading start and end, only with `pinColumns`; several per
 * side work), `isSortable`, `isResizable`, `numeric` (kit `wu-table-num` on header and cells),
 * `editable` (`text`, `number`, `select` or `search`), `options` for a select editor, `onSearch`
 * and `labelKey` for a search editor, `cell` (a component rendered with `value`, `row` and
 * `column` in place of `children`) and `stackedLabel` (`false` hides the kit `wu-table-label` that
 * `stacked` rows show). Keep `columns` and `rows` stable between renders, as with any TanStack table.
 *
 * Every column without `isResizable: false` has a resize handle, a focusable separator: drag it,
 * or press the arrow keys (the reading end grows it). With `reorderable` each unpinned header gets
 * a grab button: drag it onto another header, or press the arrow keys to move the column one
 * place. With `onRowReorder` on an unsorted table that is not a tree, each row gets a grab button
 * the same way (arrow up and down). `showOptions` adds the column picker: a subtle "Table options"
 * button opening a `Popover` titled "Columns", with one `Checkbox` per unpinned column and a
 * "Reset columns" item when `tableId` is set. Editing opens on double click; Enter, Tab or blur
 * commit text and number editors, a pick commits select and search editors, Escape cancels, and
 * Tab walks to the next editable cell in display order. Right to left renders the columns in
 * reading order under `dir="rtl"`, with pins and resizing mirrored. The shell, state and part
 * classes (`data-table-shell`, `data-table`, `data-table--tree`, `data-table--row-click`,
 * `data-table--sticky-header`, `data-table--stacked`, `data-table__*`, `data-table-options`) come from the package
 * styles (`styles/data-table.scss`), not the kit.
 *
 * Differences from the Ember kit: the default block is `children`, a function receiving the cell;
 * a column without `cell` and without `children` shows its text value; the column order under
 * right to left is the reading order, not a mirrored array; the select column never shows in the
 * picker and never moves; `onRowReorder` is new.
 *
 * @renders wu-table, wu-table-scroll, wu-table-sort, wu-table-num, wu-table-select, wu-table-expand, wu-table-label
 * @arg columns {array} [[]] - Column definitions, shape above
 * @arg rows {array} [[]] - Row objects, each with a unique `id`; a `children` array nests rows when `tree` is set
 * @arg pinColumns {boolean} [false] - Honors `isFixed` on columns, and pins the checkbox column at the start; without it every column scrolls
 * @arg reorderable {boolean} [false] - Grab buttons on unpinned headers: drag, or arrow keys, to reorder; pinned columns never move
 * @arg sortable {boolean} [false] - Header sort buttons sort the loaded rows; cycle ascending, descending, cleared; Shift adds a column
 * @arg showOptions {boolean} [false] - Renders the column picker to hide or show unpinned columns, and Reset when `tableId` is set
 * @arg optionsTarget {Element | string} - Element, or id of an element, that hosts the column picker instead of the table toolbar; a missing element falls back to the toolbar
 * @arg optionsSize {xs | sm | md | lg | xl} [md] - Size of the column picker button
 * @arg tableId {string} - Saves order, hidden columns and widths under `table-{id}` through `useWovenStorage`; unknown keys are dropped and new columns placed on restore
 * @arg selection {array} [[]] - Selected rows, matched by `id`
 * @arg selectOnRowClick {boolean} [false] - Clicking a row toggles it; only with `onSelect`, and off while the table is editable
 * @arg tree {boolean} [false] - Rows with a `children` array nest under a `wu-table-expand` toggle; a row with `isCollapsed: true` starts closed
 * @arg dir {ltr | rtl} - Per table direction, set on the shell; unknown values inherit the page direction
 * @arg hoverable {boolean} [true] - Kit `hover` modifier on the table; pass false to opt out
 * @arg stickyHeader {boolean} [false] - Kit `sticky-header` modifier: the header sticks inside a scroller bounded by `--wu-table--MaxHeight`
 * @arg stacked {boolean} [false] - Kit `stacked` modifier: below the `sm` breakpoint each row is a card, with the first column as its title and each dispatched cell labeled by its column name
 * @arg label {string} - Names the scroll region (`role="region"`, `tabIndex={0}`), so keyboard users can focus and scroll a wide table
 * @arg getRowClass {function | string} - Class for each body row: a function is called with the row, a string applies to every row
 * @callback onSelect (rows) - Next selection after a checkbox or row toggle; passing it adds the checkbox column with a tri-state header
 * @callback onRowClick (row, event) - Row clicked outside any control; selection wins when `selectOnRowClick` is active
 * @callback onSort (sorts) - Sort changed; `sorts` is `[{ valuePath, isAscending }]`, or `[]` when cleared; the rows are sorted in the table either way
 * @callback onCellEdit (row, key, value) - A cell commit; passing it enables the editors; an unchanged text or number value is not reported, a select or search pick always is
 * @callback onRowReorder (rows) - The top level rows in their new order after a row drag or move; the table never reorders `rows` itself
 * @block default - `children`: a function returning the content of cells whose column has no `cell`; it receives `{ key, value, row, depth, hasChildren, isCollapsed }`
 * @attribute ...rest - Lands on the `data-table-shell` root; `className` is appended to its class
 * @state aria-sort - `ascending` or `descending` on the sorted header cell
 * @state data-wu-child - `true` on nested rows in a tree
 * @state data-wu-editable - `true` on the cell content of columns with an editor
 * @state data-wu-pin - `start` or `end` on pinned header and body cells; `data-wu-pin-edge` marks the cell next to the scrolling columns
 * @state data-wu-drop - `before` or `after` on the header cell or row a drag would drop next to
 * @example tsx
 *   <DataTable columns={columns} rows={rows}>
 *     {(cell) => (cell.key === 'role' ? <Badge variant="info" text={String(cell.value)} /> : String(cell.value ?? ''))}
 *   </DataTable>
 * @example tsx
 *   <DataTable columns={pinnedColumns} rows={rows} pinColumns sortable reorderable showOptions tableId="contacts" />
 * @example tsx
 *   <DataTable columns={columns} rows={rows} selection={selection} onSelect={setSelection} />
 * @example tsx
 *   <DataTable columns={editableColumns} rows={rows} onCellEdit={saveCell} />
 * @example tsx
 *   <DataTable columns={columns} rows={rows} stacked />
 * @since 1.0.0
 */
export const DataTable = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef(function DataTable<R extends DataTableRow = DataTableRow>(props: DataTableProps<R>, callerRef: ForwardedRef<HTMLDivElement>) {
  const {
    columns: columnsArg,
    rows: rowsArg,
    pinColumns,
    reorderable,
    sortable,
    showOptions,
    optionsTarget,
    optionsSize,
    tableId,
    selection: selectionArg,
    selectOnRowClick,
    tree,
    dir,
    hoverable,
    stickyHeader,
    stacked,
    label,
    getRowClass,
    onSelect,
    onRowClick,
    onSort,
    onCellEdit,
    onRowReorder,
    children,
    className,
    ...rest
  } = props;
  const columns = (columnsArg ?? NO_COLUMNS) as unknown as DataTableColumn[];
  const rows = (rowsArg ?? NO_ROWS) as DataTableRow[];
  const selection = (selectionArg ?? NO_ROWS) as DataTableRow[];
  const isSelectable = Boolean(onSelect);
  const isEditable = Boolean(onCellEdit);

  const storage = useWovenStorage();
  const layer = useLayer();
  const instructionsId = useId();
  const shellRef = useRef<HTMLDivElement | null>(null);
  const setShell = useCallback(
    (element: HTMLDivElement | null) => {
      shellRef.current = element;
      assignRef(callerRef, element);
    },
    [callerRef],
  );
  const layoutKey = `table-${tableId}`;

  // ---- column definitions and layout (order, hidden, widths) ----

  const defs = useMemo(() => (isSelectable ? [SELECT_COLUMN, ...columns] : columns), [columns, isSelectable]);
  const defsByKey = useMemo(() => new Map(defs.map((def) => [def.valuePath, def])), [defs]);
  const keys = useMemo(() => defs.map((def) => def.valuePath), [defs]);
  const edgeOf = useMemo(
    () =>
      (key: string): Edge => {
        if (!pinColumns) return undefined;
        return key === SELECT_KEY ? 'start' : EDGES[defsByKey.get(key)?.isFixed as string];
      },
    [pinColumns, defsByKey],
  );
  const isMovable = (key: string) => key !== SELECT_KEY && !edgeOf(key);

  const [layout, setLayout] = useState<DataTableLayout>(() => {
    const saved = tableId ? storage.get<Partial<DataTableLayout>>(layoutKey) : null;
    if (!saved) return { order: keys, hidden: [], widths: {} };
    const widths: Record<string, number> = {};
    for (const [key, width] of Object.entries(saved.widths ?? {})) {
      if (keys.includes(key) && typeof width === 'number') widths[key] = width;
    }
    return { order: saved.order ?? [], hidden: saved.hidden ?? [], widths };
  });

  // Recomputed from the columns, so columns added or removed later find their place. Memoized:
  // TanStack treats a new state object as a change.
  const order = useMemo(() => pinToEdges(placeKeys(layout.order, keys), edgeOf), [layout.order, keys, edgeOf]);
  const hidden = useMemo(
    () => layout.hidden.filter((key) => keys.includes(key) && key !== SELECT_KEY && !edgeOf(key)),
    [layout.hidden, keys, edgeOf],
  );
  const columnPinning = useMemo(
    () => ({ start: order.filter((key) => edgeOf(key) === 'start'), end: order.filter((key) => edgeOf(key) === 'end') }),
    [order, edgeOf],
  );
  const columnVisibility = useMemo(() => Object.fromEntries(hidden.map((key) => [key, false])), [hidden]);
  const sizing = useMemo(() => {
    const widths: Record<string, number> = {};
    for (const def of defs) if (typeof def.width === 'number') widths[def.valuePath] = def.width;
    return { ...widths, ...layout.widths };
  }, [defs, layout.widths]);

  const layoutRef = useRef({ order, hidden, widths: sizing });
  layoutRef.current = { order, hidden, widths: sizing };

  const saveLayout = (next: DataTableLayout) => {
    if (!tableId) return;
    const widths: Record<string, number> = {};
    for (const [key, width] of Object.entries(next.widths)) if (key !== SELECT_KEY) widths[key] = width;
    storage.set(layoutKey, { order: next.order, hidden: next.hidden, widths });
  };

  const updateLayout = (change: Partial<DataTableLayout>, save = true) => {
    const next = { ...layoutRef.current, ...change };
    layoutRef.current = next;
    setLayout(next);
    if (save) saveLayout(next);
  };

  const toggleColumn = (key: string) => {
    const current = layoutRef.current.hidden;
    updateLayout({ hidden: current.includes(key) ? current.filter((item) => item !== key) : [...current, key] });
  };

  const resetLayout = () => {
    storage.remove(layoutKey);
    updateLayout({ order: keys, hidden: [], widths: {} }, false);
  };

  // Moves a column among the visible ones; hidden columns keep their slots.
  const reorderColumn = (key: string, target: string) => {
    const { order: current, hidden: hiddenNow } = layoutRef.current;
    const shown = moveKey(
      current.filter((item) => !hiddenNow.includes(item)),
      key,
      target,
    );
    let next = 0;
    updateLayout({ order: current.map((item) => (hiddenNow.includes(item) ? item : shown[next++]!)) });
  };

  // ---- direction ----

  const ownDir = DIRECTIONS.includes(dir as string) ? (dir as string) : undefined;
  const [inheritedRtl, setInheritedRtl] = useState(false);
  useLayoutEffect(() => {
    setInheritedRtl(shellRef.current?.parentElement?.closest('[dir]')?.getAttribute('dir') === 'rtl');
  });
  const isRtl = ownDir ? ownDir === 'rtl' : inheritedRtl;

  // ---- sorting and tree state ----

  const [sorting, setSorting] = useState<SortingState>([]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const expanded = useMemo(() => {
    const state: Record<string, boolean> = {};
    if (!tree) return state;
    const walk = (list: DataTableRow[]) => {
      for (const row of list) {
        if (!row.children?.length) continue;
        state[String(row.id)] = !(collapsed[String(row.id)] ?? Boolean(row.isCollapsed));
        walk(row.children);
      }
    };
    walk(rows);
    return state;
  }, [rows, tree, collapsed]);

  const tableColumns = useMemo(
    () =>
      defs.map((def) => ({
        id: def.valuePath,
        accessorFn: (row: DataTableRow) => getPath(row, def.valuePath),
        header: def.name,
        minSize: def.minWidth,
        enableSorting: Boolean(sortable) && def.valuePath !== SELECT_KEY && def.isSortable !== false,
        enableResizing: def.isResizable !== false,
      })),
    [defs, sortable],
  );

  const table = useTable({
    features,
    columns: tableColumns,
    data: rows,
    getRowId: (row: DataTableRow) => String(row.id),
    getSubRows: tree ? (row: DataTableRow) => row.children : undefined,
    sortDescFirst: false,
    columnResizeMode: 'onChange',
    columnResizeDirection: isRtl ? 'rtl' : 'ltr',
    state: {
      sorting,
      expanded,
      columnOrder: order,
      columnPinning,
      columnVisibility,
      columnSizing: sizing,
    },
    onSortingChange: (updater: Updater<SortingState>) => {
      const next = functionalUpdate(updater, sorting);
      setSorting(next);
      onSort?.(next.map((sort) => ({ valuePath: sort.id, isAscending: !sort.desc })));
    },
    onExpandedChange: (updater: Updater<ExpandedState>) => {
      const next = functionalUpdate(updater, expanded);
      const flags: Record<string, boolean> = {};
      for (const id of Object.keys(expanded)) flags[id] = next !== true && !next[id];
      setCollapsed(flags);
    },
    onColumnSizingChange: (updater: Updater<Record<string, number>>) => {
      updateLayout({ widths: functionalUpdate(updater, layoutRef.current.widths) }, false);
    },
  });

  // A pointer resize saves once, when it ends.
  const resizingColumn = table.state.columnResizing.isResizingColumn;
  const wasResizing = useRef<string | false>(false);
  useEffect(() => {
    if (wasResizing.current && !resizingColumn) saveLayout(layoutRef.current);
    wasResizing.current = resizingColumn;
  });

  // The table always builds one header group, even with no columns.
  const headers = table.getHeaderGroups()[0]!.headers;
  const tableRows = table.getRowModel().rows;
  const visibleColumns = headers.map((header) => header.column as TableColumn);
  const firstDataKey = visibleColumns.find((column) => column.id !== SELECT_KEY)?.id;

  // Widths: measured once a column is touched, so the model matches what the browser drew.
  // Called from a resize handle, which sits inside the column's header cell.
  const measure = (key: string): number => {
    const th = shellRef.current!.querySelector<HTMLElement>(`th[data-wu-key="${CSS.escape(key)}"]`)!;
    return Math.round(th.getBoundingClientRect().width);
  };

  const ensureSize = (key: string) => {
    if (typeof layoutRef.current.widths[key] === 'number') return;
    const width = measure(key);
    if (width > 0) flushSync(() => updateLayout({ widths: { ...layoutRef.current.widths, [key]: width } }, false));
  };

  const startResize = (header: Header<Features, DataTableRow, unknown>, event: MouseEvent | TouchEvent) => {
    ensureSize(header.column.id);
    header.getResizeHandler()(event);
  };

  const resizeByKey = (column: TableColumn, event: KeyboardEvent) => {
    const grow = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const shrink = isRtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key !== grow && event.key !== shrink) return;
    event.preventDefault();
    ensureSize(column.id);
    const step = event.key === grow ? RESIZE_STEP : -RESIZE_STEP;
    const min = column.columnDef.minSize ?? 20;
    const width = Math.max(min, column.getSize() + step);
    updateLayout({ widths: { ...layoutRef.current.widths, [column.id]: width } });
  };

  const moveColumnByKey = (key: string, event: KeyboardEvent) => {
    const later = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const earlier = isRtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key !== later && event.key !== earlier) return;
    event.preventDefault();
    const movable = visibleColumns.map((column) => column.id).filter(isMovable);
    const target = movable[movable.indexOf(key) + (event.key === later ? 1 : -1)];
    if (target) reorderColumn(key, target);
  };

  // ---- options ----

  const optionColumns = order
    .filter(isMovable)
    .map((key) => ({ key, name: defsByKey.get(key)!.name, visible: !hidden.includes(key) }));
  const [optionsHost, setOptionsHost] = useState<Element | null>(null);
  useEffect(() => {
    setOptionsHost(optionsTarget instanceof Element ? optionsTarget : typeof optionsTarget === 'string' ? document.getElementById(optionsTarget) : null);
  }, [optionsTarget]);
  const options =
    showOptions && optionColumns.length ? (
      <DataTableOptions columns={optionColumns} onToggle={toggleColumn} onReset={tableId ? resetLayout : undefined} size={optionsSize} />
    ) : null;

  // ---- selection ----

  const isRowSelected = (row: DataTableRow) => selection.some((item) => item?.id === row?.id);
  const selectedOnPage = rows.filter(isRowSelected).length;
  const allSelected = rows.length > 0 && selectedOnPage === rows.length;
  const someSelected = selectedOnPage > 0 && !allSelected;

  const toggleRow = (row: DataTableRow) => {
    const next = isRowSelected(row) ? selection.filter((item) => item?.id !== row.id) : [...selection, row];
    onSelect!(next as R[]);
  };

  const toggleAll = () => {
    const pageIds = new Set(rows.map((row) => row.id));
    const others = selection.filter((item) => !pageIds.has(item?.id));
    onSelect!((allSelected ? others : [...others, ...rows]) as R[]);
  };

  // Row click selection is off on editable tables: single and double click must not compete.
  const rowClickSelects = Boolean(selectOnRowClick && isSelectable && !isEditable);
  const hasRowClick = rowClickSelects || Boolean(onRowClick);

  const handleRowClick = (row: DataTableRow, event: MouseEvent<HTMLTableRowElement>) => {
    if (!hasRowClick || (event.target as Element).closest(ROW_CONTROLS)) return;
    if (rowClickSelects) toggleRow(row);
    else onRowClick!(row as R, event);
  };

  const rowClassFor = (row: DataTableRow): string | undefined => {
    if (typeof getRowClass === 'function') return getRowClass(row as R) || undefined;
    return typeof getRowClass === 'string' ? getRowClass : undefined;
  };

  // ---- row reorder ----

  const canReorderRows = Boolean(onRowReorder) && !tree && sorting.length === 0;

  const reorderRow = (id: string, target: string) => {
    const ids = moveKey(
      rows.map((row) => String(row.id)),
      id,
      target,
    );
    const byId = new Map(rows.map((row) => [String(row.id), row]));
    onRowReorder!(ids.map((item) => byId.get(item)!) as R[]);
  };

  const moveRowByKey = (id: string, event: KeyboardEvent) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const ids = rows.map((row) => String(row.id));
    const target = ids[ids.indexOf(id) + (event.key === 'ArrowDown' ? 1 : -1)];
    if (target) reorderRow(id, target);
  };

  // ---- drag ----

  const [drop, setDrop] = useState<{ id: string; side: 'before' | 'after' } | null>(null);
  const dragEnabled = Boolean(reorderable) || canReorderRows;

  const sideOf = (sourceId: string, targetId: string): 'before' | 'after' => {
    const list = sourceId.startsWith('col:') ? visibleColumns.map((column) => `col:${column.id}`) : rows.map((row) => `row:${row.id}`);
    return list.indexOf(sourceId) < list.indexOf(targetId) ? 'after' : 'before';
  };

  const onDragOver = (sourceId: string, targetId: string | undefined) => {
    setDrop(targetId && targetId !== sourceId ? { id: targetId, side: sideOf(sourceId, targetId) } : null);
  };

  const onDragEnd = (sourceId: string, targetId: string | undefined, canceled: boolean) => {
    setDrop(null);
    if (canceled || !targetId || targetId === sourceId) return;
    if (sourceId.startsWith('col:')) reorderColumn(sourceId.slice(4), targetId.slice(4));
    else reorderRow(sourceId.slice(4), targetId.slice(4));
  };

  // ---- editing ----

  const [editing, setEditing] = useState<Editing | null>(null);
  const [draft, setDraft] = useState('');

  const editorFor = (def: DataTableColumn | undefined) => (isEditable && def && EDITORS.includes(def.editable as string) ? def.editable : null);

  const startEdit = (row: TableRow, key: string) => {
    if (!editorFor(defsByKey.get(key))) return;
    const value = getPath(row.original, key);
    setDraft(value === null || value === undefined ? '' : String(value));
    setEditing({ rowId: row.id, key });
  };

  const editingRow = editing ? tableRows.find((row) => row.id === editing.rowId) : undefined;

  // The editor handlers below run only from a rendered editor, which exists only for the
  // edited cell of a shown row, so `editing` and `editingRow` are set there.
  const commitEdit = () => {
    const def = defsByKey.get(editing!.key)!;
    const before = getPath(editingRow!.original, editing!.key);
    let value: unknown = draft;
    if (def.editable === 'number') value = draft === '' ? null : Number(draft);
    setEditing(null);
    const same = (before === null || before === undefined ? '' : String(before)) === (value === null ? '' : String(value));
    if (!same) onCellEdit!(editingRow!.original as R, editing!.key, value);
  };

  const commitPick = (value: unknown) => {
    setEditing(null);
    onCellEdit!(editingRow!.original as R, editing!.key, value);
  };

  // Next (or previous) editable cell in display order, continuing on the next row.
  const adjacentEditable = (step: number): Editing | null => {
    const editable = visibleColumns.filter((column) => editorFor(defsByKey.get(column.id))).map((column) => column.id);
    let rowIndex = tableRows.findIndex((row) => row.id === editing!.rowId);
    let columnIndex = editable.indexOf(editing!.key) + step;
    if (columnIndex >= editable.length) {
      columnIndex = 0;
      rowIndex += 1;
    } else if (columnIndex < 0) {
      columnIndex = editable.length - 1;
      rowIndex -= 1;
    }
    const row = tableRows[rowIndex];
    return row ? { rowId: row.id, key: editable[columnIndex]! } : null;
  };

  const handleEditorKeydown = (event: KeyboardEvent<HTMLDivElement>) => {
    const kind = defsByKey.get(editing!.key)!.editable;
    const textLike = kind === 'text' || kind === 'number';
    if (event.key === 'Escape') {
      event.preventDefault();
      setEditing(null);
    } else if (event.key === 'Enter' && textLike) {
      event.preventDefault();
      commitEdit();
    } else if (event.key === 'Tab') {
      // The browser must not move focus itself; the next editor takes it.
      event.preventDefault();
      const next = adjacentEditable(event.shiftKey ? -1 : 1);
      if (textLike) commitEdit();
      else setEditing(null);
      const nextRow = next && tableRows.find((row) => row.id === next.rowId);
      if (nextRow) startEdit(nextRow, next!.key);
    }
  };

  // Focus leaving the editor and its hosted menu ends the edit.
  const handleEditorBlur = (event: FocusEvent<HTMLDivElement>) => {
    const wrapper = event.currentTarget;
    const to = event.relatedTarget as Node | null;
    if (to && (wrapper.contains(to) || layer.elementFor(wrapper).contains(to))) return;
    const kind = defsByKey.get(editing!.key)!.editable;
    if (kind === 'text' || kind === 'number') commitEdit();
    else setEditing(null);
  };

  // Display name for a search editor, whether the cell holds an object or a string.
  const searchLabel = (row: TableRow, def: DataTableColumn) => {
    const value = getPath(row.original, def.valuePath);
    if (value && typeof value === 'object') return String((value as Record<string, unknown>)[def.labelKey ?? 'name'] ?? '');
    return value === null || value === undefined ? '' : String(value);
  };

  const renderEditor = (row: TableRow, def: DataTableColumn) => {
    const value = getPath(row.original, def.valuePath);
    let control: ReactNode;
    if (def.editable === 'select') {
      control = <Dropdown filterable options={def.options} value={value} size="sm" align="start" onSelect={commitPick} />;
    } else if (def.editable === 'search') {
      const labelKey = def.labelKey ?? 'name';
      const search = async (term: string) => {
        const found = (await def.onSearch?.(term)) ?? [];
        return found.map((item) =>
          item && typeof item === 'object' ? { value: item, label: String((item as Record<string, unknown>)[labelKey] ?? '') } : item,
        ) as DropdownEntry[];
      };
      control = <Dropdown filterable remote value={value} selectedLabel={searchLabel(row, def)} size="sm" onSearch={search} onSelect={commitPick} />;
    } else {
      control = <Input type={def.editable === 'number' ? 'number' : 'text'} size="sm" value={draft} onInput={setDraft} />;
    }
    return (
      <CellEditor columnKey={def.valuePath} onKeyDown={handleEditorKeydown} onBlur={handleEditorBlur}>
        {control}
      </CellEditor>
    );
  };

  // ---- rendering ----

  const pinStyle = (column: TableColumn, sized: boolean): CSSProperties | undefined => {
    const edge = column.getIsPinned();
    if (!edge && !sized) return undefined;
    const width = `${column.getSize()}px`;
    if (!edge) return { width };
    return edge === 'start' ? { width, insetInlineStart: `${column.getStart('start')}px` } : { width, insetInlineEnd: `${column.getAfter('end')}px` };
  };

  const pinAttributes = (column: TableColumn) => {
    const edge = column.getIsPinned();
    if (!edge) return {};
    const pinned = edge === 'start' ? table.getStartVisibleLeafColumns() : table.getEndVisibleLeafColumns();
    const isEdge = edge === 'start' ? pinned[pinned.length - 1] === column : pinned[0] === column;
    return { 'data-wu-pin': edge, 'data-wu-pin-edge': isEdge ? 'true' : undefined };
  };

  const cellClass = (key: string) =>
    classNames(defsByKey.get(key)?.numeric && 'wu-table-num', key === SELECT_KEY && 'wu-table-select') || undefined;

  const renderContent = (row: TableRow, def: DataTableColumn) => {
    const value = getPath(row.original, def.valuePath);
    if (def.cell) {
      const Cell = def.cell;
      return (
        <>
          <StackedLabel column={def} />
          <Cell value={value} row={row.original} column={def} />
        </>
      );
    }
    if (children) {
      return children({
        key: def.valuePath,
        value,
        row: row.original as R,
        depth: row.depth,
        hasChildren: row.getCanExpand(),
        isCollapsed: row.getCanExpand() && !row.getIsExpanded(),
      });
    }
    return typeof value === 'string' || typeof value === 'number' ? value : null;
  };

  const renderBodyCell = (row: TableRow, column: TableColumn) => {
    const key = column.id;
    const def = defsByKey.get(key)!;
    const sized = typeof sizing[key] === 'number' || Boolean(column.getIsPinned());
    let content: ReactNode;
    if (key === SELECT_KEY) {
      content = (
        <div className="data-table__select">
          <Checkbox checked={isRowSelected(row.original)} onChange={() => toggleRow(row.original)} aria-label="Select row" data-test-wu-data-table-select-row="" />
        </div>
      );
    } else if (editing && editing.rowId === row.id && editing.key === key) {
      content = renderEditor(row, def);
    } else {
      content = (
        <div className="data-table__cell" data-wu-editable={editorFor(def) ? 'true' : undefined} onDoubleClick={() => startEdit(row, key)}>
          {renderContent(row, def)}
        </div>
      );
    }
    const lead = key === firstDataKey && (tree || canReorderRows);
    return (
      <td key={key} className={cellClass(key)} style={pinStyle(column, sized)} {...pinAttributes(column)}>
        {lead ? (
          <div className="data-table__lead" style={{ '--data-table-depth': row.depth } as CSSProperties}>
            {canReorderRows && <RowGrab id={row.id} describedBy={instructionsId} onKeyDown={(event) => moveRowByKey(row.id, event)} />}
            {tree &&
              (row.getCanExpand() ? (
                <button
                  type="button"
                  className="wu-table-expand"
                  aria-expanded={row.getIsExpanded() ? 'true' : 'false'}
                  aria-label="Child rows"
                  data-test-wu-data-table-expand={row.id}
                  onClick={() => row.toggleExpanded()}
                />
              ) : (
                <span className="data-table__expand-space" aria-hidden="true" />
              ))}
            {content}
          </div>
        ) : (
          content
        )}
      </td>
    );
  };

  const renderHeader = (header: Header<Features, DataTableRow, unknown>) => {
    const column = header.column as TableColumn;
    const key = column.id;
    const def = defsByKey.get(key)!;
    const sorted = column.getIsSorted();
    const sized = typeof sizing[key] === 'number' || Boolean(column.getIsPinned());
    const canResize = column.getCanResize();
    const label = def.name;

    let content: ReactNode;
    if (key === SELECT_KEY) {
      content = (
        <div className="data-table__select">
          <Checkbox checked={allSelected} indeterminate={someSelected} onChange={toggleAll} aria-label="Select all rows" data-test-wu-data-table-select-all="" />
        </div>
      );
    } else if (column.getCanSort()) {
      content = (
        <button type="button" className="wu-table-sort" data-test-wu-data-table-sort={key} onClick={column.getToggleSortingHandler()}>
          <span>{label}</span>
        </button>
      );
    } else {
      content = label;
    }

    return (
      <HeaderCell
        key={key}
        columnKey={key}
        label={label}
        draggable={Boolean(reorderable) && isMovable(key)}
        describedBy={instructionsId}
        drop={drop?.id === `col:${key}` ? drop.side : undefined}
        className={cellClass(key)}
        style={pinStyle(column, sized)}
        aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : undefined}
        onGrabKeyDown={(event) => moveColumnByKey(key, event)}
        {...pinAttributes(column)}
      >
        {content}
        {canResize && key !== SELECT_KEY && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label={`Resize ${label}`}
            aria-valuenow={Math.round(column.getSize())}
            aria-valuemin={column.columnDef.minSize ?? 20}
            tabIndex={0}
            className="data-table__resize"
            data-wu-resizing={column.getIsResizing() ? 'true' : undefined}
            data-test-wu-data-table-resize={key}
            onMouseDown={(event) => startResize(header, event)}
            onTouchStart={(event) => startResize(header, event)}
            onKeyDown={(event) => resizeByKey(column, event)}
          />
        )}
      </HeaderCell>
    );
  };

  const scrollAttributes = label ? { role: 'region', 'aria-label': label, tabIndex: 0 } : {};

  const tableElement = (
    <div
      className={classNames(
        'data-table',
        tree && 'data-table--tree',
        hasRowClick && 'data-table--row-click',
        stickyHeader && 'data-table--sticky-header',
        stacked && 'data-table--stacked',
      )}
    >
      <div className="wu-table-scroll" {...scrollAttributes}>
        <table className={classNames('wu-table', hoverable !== false && 'hover', stickyHeader && 'sticky-header', stacked && 'stacked')}>
          <thead>
            <tr>{headers.map(renderHeader)}</tr>
          </thead>
          <tbody>
            {tableRows.map((row) => (
              <BodyRow
                key={row.id}
                id={row.id}
                droppable={canReorderRows && row.depth === 0}
                drop={drop?.id === `row:${row.id}` ? drop.side : undefined}
                className={rowClassFor(row.original)}
                data-wu-child={row.depth ? 'true' : undefined}
                data-test-wu-data-table-row={row.id}
                onClick={(event) => handleRowClick(row.original, event)}
              >
                {row.getVisibleCells().map((cell) => renderBodyCell(row, cell.column as TableColumn))}
              </BodyRow>
            ))}
          </tbody>
        </table>
      </div>
      {dragEnabled && (
        <span id={instructionsId} className="sr-only">
          Arrow keys move it one place.
        </span>
      )}
    </div>
  );

  return (
    <div ref={setShell} data-test-wu-data-table="" dir={ownDir} {...rest} className={classNames('data-table-shell', className)}>
      {options && (optionsHost ? createPortal(options, optionsHost) : <div className="data-table-shell__toolbar">{options}</div>)}
      {dragEnabled ? (
        <DragDropProvider
          sensors={[PointerSensor]}
          onDragOver={(event) => onDragOver(String(event.operation.source?.id), event.operation.target?.id as string | undefined)}
          onDragEnd={(event) => onDragEnd(String(event.operation.source?.id), event.operation.target?.id as string | undefined, event.canceled)}
        >
          {tableElement}
          <DragOverlay dropAnimation={null}>
            {(source) => <div className="data-table__ghost">{(source.data as { label: string }).label}</div>}
          </DragOverlay>
        </DragDropProvider>
      ) : (
        tableElement
      )}
    </div>
  );
}), { displayName: 'DataTable' }) as DataTableComponent;

interface HeaderCellProps extends ComponentProps<'th'> {
  columnKey: string;
  label: string;
  draggable: boolean;
  describedBy: string;
  drop?: 'before' | 'after';
  onGrabKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

// A header cell; with `draggable` its grab button drags it onto other headers, which are drop targets.
function HeaderCell({ columnKey, label, draggable, describedBy, drop, onGrabKeyDown, children, ...rest }: HeaderCellProps) {
  const [cell, setCell] = useState<HTMLTableCellElement | null>(null);
  const [handle, setHandle] = useState<HTMLButtonElement | null>(null);
  const id = `col:${columnKey}`;
  useDraggable({ id, type: 'column', element: cell, handle, disabled: !draggable, data: { label } });
  useDroppable({ id, type: 'column', accept: 'column', element: cell, disabled: !draggable });

  return (
    <th ref={setCell} scope="col" data-wu-key={columnKey} data-wu-drop={drop} {...rest}>
      {draggable && (
        <button
          ref={setHandle}
          type="button"
          className="data-table__grab"
          aria-label={`Move column ${label}`}
          aria-describedby={describedBy}
          data-test-wu-data-table-grab={columnKey}
          onKeyDown={onGrabKeyDown}
        />
      )}
      {children}
    </th>
  );
}

interface BodyRowProps extends ComponentProps<'tr'> {
  id: string;
  droppable: boolean;
  drop?: 'before' | 'after';
}

// A body row; with `droppable` it is a drop target for row drags.
function BodyRow({ id, droppable, drop, children, ...rest }: BodyRowProps) {
  const [row, setRow] = useState<HTMLTableRowElement | null>(null);
  useDroppable({ id: `row:${id}`, type: 'row', accept: 'row', element: row, disabled: !droppable });
  return (
    <tr ref={setRow} data-wu-drop={drop} {...rest}>
      {children}
    </tr>
  );
}

interface RowGrabProps {
  id: string;
  describedBy: string;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

// Grab button of a row; the row's `tr` is the dragged element.
function RowGrab({ id, describedBy, onKeyDown }: RowGrabProps) {
  const [handle, setHandle] = useState<HTMLButtonElement | null>(null);
  const element = handle?.closest('tr') ?? null;
  useDraggable({ id: `row:${id}`, type: 'row', element, handle, data: { label: element?.textContent?.trim() ?? '' } });
  return (
    <button
      ref={setHandle}
      type="button"
      className="data-table__grab"
      aria-label="Move row"
      aria-describedby={describedBy}
      data-test-wu-data-table-row-grab={id}
      onKeyDown={onKeyDown}
    />
  );
}

interface CellEditorProps {
  columnKey: string;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onBlur: (event: FocusEvent<HTMLDivElement>) => void;
  children: ReactNode;
}

// The editor takes focus once its control's own listeners are attached, so the focus waits one task.
function CellEditor({ columnKey, onKeyDown, onBlur, children }: CellEditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      const input = ref.current?.querySelector('input');
      input?.focus();
      input?.select();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div ref={ref} className="data-table__editor" data-key={columnKey} data-test-wu-data-table-editor={columnKey} onKeyDown={onKeyDown} onBlur={onBlur}>
      {children}
    </div>
  );
}
