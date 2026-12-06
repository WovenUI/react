import { act, fireEvent } from '@testing-library/react';
import { createRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { CellTag } from '../src/components/cell-tag';
import { CellText } from '../src/components/cell-text';
import { moveKey } from '../src/components/-data-table';
import { DataTable, type DataTableColumn, type DataTableRow } from '../src/components/data-table';
import { LayerHost } from '../src/components/layer-host';
import { renderWithServices } from './helpers';

const ROW = (id: string) => `[data-test-wu-data-table-row="${id}"]`;
const SORT = (key: string) => `[data-test-wu-data-table-sort="${key}"]`;
const TRIGGER = '[data-test-wu-data-table-options]';
const TOGGLE = (key: string) => `[data-test-wu-data-table-column-toggle="${key}"]`;
const EDITOR = '[data-test-wu-data-table-editor]';

const el = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const headerTexts = () => all('thead th').map((th) => th.textContent!.trim());
const rowIds = () => all('tbody tr').map((tr) => tr.getAttribute('data-test-wu-data-table-row'));
const rowClasses = () => all('tbody tr').map((tr) => tr.className);
const flush = (ms = 0) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));
const saved = (id: string) => JSON.parse(localStorage.getItem(`woven-table-${id}`) ?? 'null');

let columns: DataTableColumn[];
let rows: DataTableRow[];

// jsdom lays nothing out. Header cells are 100px wide side by side and rows 40px high, in DOM order;
// an element moved by dnd-kit's --dnd-translate moves with it, so drags find their targets.
const originalRect = HTMLElement.prototype.getBoundingClientRect;
let popoverSheet: HTMLStyleElement;

function rectFor(element: HTMLElement): DOMRect {
  const shift = parseFloat(element.style.getPropertyValue('--dnd-translate')) || 0;
  const shiftY = parseFloat(element.style.getPropertyValue('--dnd-translate').split(' ')[1] ?? '') || 0;
  const th = element.closest('th');
  const tr = element.closest('tbody tr');
  let left = 0;
  let top = 0;
  let width = 100;
  if (th) left = [...th.parentElement!.children].indexOf(th) * 100;
  else if (tr) {
    top = 40 + [...tr.parentElement!.children].indexOf(tr) * 40;
    width = 600;
  }
  left += shift;
  top += shiftY;
  return { left, top, width, height: 40, right: left + width, bottom: top + 40, x: left, y: top, toJSON: () => ({}) } as DOMRect;
}

beforeEach(() => {
  columns = [{ name: 'Name', valuePath: 'name' }];
  rows = [
    { id: '1', name: 'Live', status: 'COMPLETED' },
    { id: '2', name: 'Dead', status: 'CANCELLED' },
  ];
  localStorage.clear();
  popoverSheet = document.createElement('style');
  popoverSheet.textContent = '[popover] { display: block !important; }';
  document.head.append(popoverSheet);
  HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect(this: HTMLElement) {
    return rectFor(this);
  };
  HTMLElement.prototype.showPopover = function showPopover() {};
  HTMLElement.prototype.hidePopover = function hidePopover() {};
  Element.prototype.scrollIntoView = function scrollIntoView() {};
  // dnd-kit reads these browser APIs; jsdom lacks them.
  Element.prototype.setPointerCapture = function setPointerCapture() {};
  Element.prototype.releasePointerCapture = function releasePointerCapture() {};
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.getAnimations = () => [];
  Element.prototype.animate = (() => ({ finished: Promise.resolve(), cancel() {}, finish() {} })) as unknown as Element['animate'];
  Object.assign(document, { getAnimations: () => [], elementFromPoint: () => null, elementsFromPoint: () => [] });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } });
});

afterEach(() => {
  popoverSheet.remove();
  HTMLElement.prototype.getBoundingClientRect = originalRect;
  vi.unstubAllGlobals();
});

// A pointer drag in steps, as dnd-kit expects: press, move past its distance, release.
async function pointerDrag(handle: HTMLElement, from: { x: number; y: number }, to: { x: number; y: number }) {
  const send = (type: string, x: number, y: number, target: EventTarget) =>
    act(async () => {
      target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, button: 0, buttons: 1, isPrimary: true, pointerType: 'mouse' }));
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
  await send('pointerdown', from.x, from.y, handle);
  for (let step = 1; step <= 5; step++) {
    await send('pointermove', from.x + ((to.x - from.x) * step) / 5, from.y + ((to.y - from.y) * step) / 5, document);
  }
  return () => send('pointerup', to.x, to.y, document);
}

describe('DataTable', () => {
  describe('getRowClass', () => {
    test('renders without a getRowClass at all', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} />);
      expect(all('tbody tr')).toHaveLength(2);
    });

    test('a function is asked per row', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} getRowClass={(row) => (row.status === 'CANCELLED' ? 'is-muted' : '')} />);
      const classes = rowClasses();
      expect(classes[0]).not.toContain('is-muted');
      expect(classes[1]).toContain('is-muted');
    });

    test('a string applies to every row', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} getRowClass="is-muted" />);
      for (const className of rowClasses()) expect(className).toContain('is-muted');
    });

    test('anything else is ignored instead of breaking the render', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} getRowClass={42 as unknown as string} />);
      expect(all('tbody tr')).toHaveLength(2);
      for (const className of rowClasses()) expect(className).toBe('');
    });

    test('a function returning nothing does not print undefined', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} getRowClass={() => undefined} />);
      for (const className of rowClasses()) expect(className).not.toContain('undefined');
    });
  });

  test('renders the kit wu-table grammar in its own shell', () => {
    renderWithServices(<DataTable columns={columns} rows={rows} className="mine" data-test-own="" />);

    const shell = el('[data-test-wu-data-table]');
    expect(shell.className).toBe('data-table-shell mine');
    expect(shell.hasAttribute('data-test-own')).toBe(true);
    expect(el('.data-table .wu-table-scroll table').className).toBe('wu-table hover');
    expect(all('thead th').every((th) => th.getAttribute('scope') === 'col')).toBe(true);
  });

  test('a ref reaches the data-table-shell root', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithServices(<DataTable columns={columns} rows={rows} ref={ref} />);

    expect(ref.current).toBe(el('[data-test-wu-data-table]'));
  });

  test('a column without a cell and without children shows its text value, never an object', () => {
    columns = [
      { name: 'Name', valuePath: 'name' },
      { name: 'Units', valuePath: 'units' },
      { name: 'Owner', valuePath: 'owner' },
      { name: 'City', valuePath: 'address.city' },
    ];
    rows = [{ id: '1', name: 'Ada', units: 3, owner: { name: 'Bo' }, address: { city: 'Oslo' } }, { id: '2' }];
    renderWithServices(<DataTable columns={columns} rows={rows} />);

    expect(all(`${ROW('1')} td`).map((td) => td.textContent)).toEqual(['Ada', '3', '', 'Oslo']);
    expect(all(`${ROW('2')} td`).map((td) => td.textContent)).toEqual(['', '', '', '']);
  });

  test('without columns or rows the table renders empty', () => {
    renderWithServices(<DataTable />);
    expect(all('thead th')).toHaveLength(0);
    expect(all('tbody tr')).toHaveLength(0);
  });

  test('rows are hoverable by default and opt out with hoverable={false}', () => {
    const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} />);
    expect(el('table').classList.contains('hover')).toBe(true);

    rerender(<DataTable columns={columns} rows={rows} hoverable={false} />);
    expect(el('table').classList.contains('hover')).toBe(false);
  });

  test('stickyHeader adds the sticky header modifier', () => {
    const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} />);
    expect(el('.data-table').classList.contains('data-table--sticky-header')).toBe(false);
    expect(el('table').classList.contains('sticky-header')).toBe(false);

    rerender(<DataTable columns={columns} rows={rows} stickyHeader />);
    expect(el('.data-table').classList.contains('data-table--sticky-header')).toBe(true);
    expect(el('table').classList.contains('sticky-header')).toBe(true);
  });

  test('stacked adds the stacked modifier', () => {
    const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} />);
    expect(el('.data-table').classList.contains('data-table--stacked')).toBe(false);
    expect(el('table').classList.contains('stacked')).toBe(false);

    rerender(<DataTable columns={columns} rows={rows} stacked />);
    expect(el('.data-table').classList.contains('data-table--stacked')).toBe(true);
    expect(el('table').classList.contains('stacked')).toBe(true);
  });

  test('label names the scroll region and makes it focusable', () => {
    const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} />);
    expect(el('.wu-table-scroll').hasAttribute('role')).toBe(false);
    expect(el('.wu-table-scroll').hasAttribute('tabindex')).toBe(false);

    rerender(<DataTable columns={columns} rows={rows} label="Invoices" />);
    expect(el('.wu-table-scroll').getAttribute('role')).toBe('region');
    expect(el('.wu-table-scroll').getAttribute('aria-label')).toBe('Invoices');
    expect(el('.wu-table-scroll').getAttribute('tabindex')).toBe('0');
  });

  test('numeric columns use wu-table-num on header and cells', () => {
    columns = [
      { name: 'Name', valuePath: 'name' },
      { name: 'Units', valuePath: 'units', numeric: true },
    ];
    renderWithServices(<DataTable columns={columns} rows={[{ id: '1', name: 'A', units: 3 }]} />);

    const headers = all('thead th');
    const cells = all('tbody td');
    expect(headers[0]!.classList.contains('wu-table-num')).toBe(false);
    expect(headers[1]!.classList.contains('wu-table-num')).toBe(true);
    expect(cells[0]!.classList.contains('wu-table-num')).toBe(false);
    expect(cells[1]!.classList.contains('wu-table-num')).toBe(true);
  });

  test('with no columns it renders no header cells and still lists the rows', () => {
    renderWithServices(<DataTable columns={[]} rows={rows} />);
    expect(all('thead th')).toHaveLength(0);
    expect(rowIds()).toEqual(['1', '2']);
  });

  describe('sorting', () => {
    test('a sortable header is a wu-table-sort button that sorts the rows and reports aria-sort', () => {
      rows = [
        { id: '1', name: 'Beta' },
        { id: '2', name: 'Alpha' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} sortable />);

      expect(el('thead th').hasAttribute('aria-sort')).toBe(false);
      expect(el(SORT('name')).className).toBe('wu-table-sort');
      expect(el(SORT('name')).textContent).toBe('Name');

      el<HTMLButtonElement>(SORT('name')).focus();
      fireEvent.click(el(SORT('name')));
      expect(el('thead th').getAttribute('aria-sort')).toBe('ascending');
      expect(rowIds()).toEqual(['2', '1']);

      fireEvent.click(el(SORT('name')));
      expect(el('thead th').getAttribute('aria-sort')).toBe('descending');
      expect(rowIds()).toEqual(['1', '2']);
      expect(document.activeElement, 'focus stays on the sort button').toBe(el(SORT('name')));

      fireEvent.click(el(SORT('name')));
      expect(el('thead th').hasAttribute('aria-sort')).toBe(false);
      expect(rowIds()).toEqual(['1', '2']);
    });

    test('numbers sort ascending first too, and isSortable false leaves a plain header', () => {
      columns = [
        { name: 'Units', valuePath: 'units' },
        { name: 'Note', valuePath: 'note', isSortable: false },
      ];
      rows = [
        { id: '1', units: 9, note: 'a' },
        { id: '2', units: 3, note: 'b' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} sortable />);

      expect(document.querySelector(SORT('note'))).toBeNull();
      expect(all('thead th')[1]!.textContent).toBe('Note');
      fireEvent.click(el(SORT('units')));
      expect(rowIds()).toEqual(['2', '1']);
    });

    test('without sortable there are no sort buttons', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} />);
      expect(document.querySelector('.wu-table-sort')).toBeNull();
    });

    test('onSort reports the sorts on each header click, Shift adds a second column', () => {
      const onSort = vi.fn();
      columns = [
        { name: 'Name', valuePath: 'name' },
        { name: 'Status', valuePath: 'status' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} sortable onSort={onSort} />);

      fireEvent.click(el(SORT('name')));
      fireEvent.click(el(SORT('name')));
      fireEvent.click(el(SORT('name')));
      fireEvent.click(el(SORT('name')));
      fireEvent.click(el(SORT('status')), { shiftKey: true });

      expect(onSort.mock.calls.map(([sorts]) => sorts)).toEqual([
        [{ valuePath: 'name', isAscending: true }],
        [{ valuePath: 'name', isAscending: false }],
        [],
        [{ valuePath: 'name', isAscending: true }],
        [
          { valuePath: 'name', isAscending: true },
          { valuePath: 'status', isAscending: true },
        ],
      ]);
    });

    test('Enter on a sort button does not sort a second time on keyup', () => {
      const onSort = vi.fn();
      renderWithServices(<DataTable columns={columns} rows={rows} sortable onSort={onSort} />);
      fireEvent.keyUp(el(SORT('name')), { key: 'Enter' });
      expect(onSort).not.toHaveBeenCalled();
    });
  });

  describe('selection', () => {
    test('the checkbox column is the kit wu-table-select cell', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} selection={[rows[0]!]} onSelect={() => {}} />);

      expect(all('thead th.wu-table-select')).toHaveLength(1);
      expect(all('tbody td.wu-table-select')).toHaveLength(2);
      expect(el<HTMLInputElement>(`${ROW('1')} td.wu-table-select input`).checked).toBe(true);
      expect(el<HTMLInputElement>(`${ROW('2')} td.wu-table-select input`).checked).toBe(false);
      expect(el('[data-test-wu-data-table-select-all] input').getAttribute('aria-label')).toBe('Select all rows');
      expect(el<HTMLInputElement>('[data-test-wu-data-table-select-all] input').indeterminate).toBe(true);
      expect(el(`${ROW('1')} [data-test-wu-data-table-select-row] input`).getAttribute('aria-label')).toBe('Select row');
      expect(document.querySelector('[data-test-wu-data-table-resize="__select__"]')).toBeNull();
    });

    test('a row checkbox deselects a selected row and the header checkbox selects the page, keeping other pages', () => {
      const onSelect = vi.fn();
      const elsewhere = { id: '9' };
      renderWithServices(<DataTable columns={columns} rows={rows} selection={[elsewhere, rows[0]!]} onSelect={onSelect} />);

      fireEvent.click(el(`${ROW('1')} [data-test-wu-data-table-select-row] input`));
      fireEvent.click(el(`${ROW('2')} [data-test-wu-data-table-select-row] input`));
      fireEvent.click(el('[data-test-wu-data-table-select-all] input'));

      expect(onSelect.mock.calls.map(([next]) => next.map((row: DataTableRow) => row.id))).toEqual([['9'], ['9', '1', '2'], ['9', '1', '2']]);
    });

    test('with every row selected the header checkbox clears the page', () => {
      const onSelect = vi.fn();
      renderWithServices(<DataTable columns={columns} rows={rows} selection={rows} onSelect={onSelect} />);

      expect(el<HTMLInputElement>('[data-test-wu-data-table-select-all] input').checked).toBe(true);
      fireEvent.click(el('[data-test-wu-data-table-select-all] input'));
      expect(onSelect).toHaveBeenCalledWith([]);
    });

    test('selectOnRowClick toggles the clicked row through onSelect', () => {
      const onSelect = vi.fn();
      renderWithServices(<DataTable columns={columns} rows={rows} selection={[]} selectOnRowClick onSelect={onSelect} />);

      expect(el('.data-table').classList.contains('data-table--row-click')).toBe(true);
      fireEvent.click(el(`${ROW('2')} td:last-child`));
      expect(onSelect.mock.calls.map(([next]) => next.map((row: DataTableRow) => row.id))).toEqual([['2']]);
    });

    test('without selectOnRowClick a row click does not select', () => {
      const onSelect = vi.fn();
      renderWithServices(<DataTable columns={columns} rows={rows} onSelect={onSelect} />);
      fireEvent.click(el(`${ROW('2')} td:last-child`));
      expect(onSelect).not.toHaveBeenCalled();
      expect(el('.data-table').classList.contains('data-table--row-click')).toBe(false);
    });

    test('row click selection is off on an editable table', () => {
      const onSelect = vi.fn();
      renderWithServices(<DataTable columns={columns} rows={rows} selectOnRowClick onSelect={onSelect} onCellEdit={() => {}} />);
      fireEvent.click(el(`${ROW('2')} td:last-child`));
      expect(onSelect).not.toHaveBeenCalled();
    });
  });

  test('onRowClick gets the row and the event, but not for a click on a control', () => {
    const onRowClick = vi.fn();
    renderWithServices(<DataTable columns={columns} rows={rows} onSelect={() => {}} onRowClick={onRowClick} />);

    fireEvent.click(el(`${ROW('1')} td:last-child`));
    fireEvent.click(el(`${ROW('2')} [data-test-wu-data-table-select-row] input`));

    expect(onRowClick.mock.calls.map(([row, event]) => [row.id, event.type])).toEqual([['1', 'click']]);
    expect(el('.data-table').classList.contains('data-table--row-click')).toBe(true);
  });

  describe('column.cell', () => {
    test('a column with a cell renders that component, with cellArgs through column', async () => {
      columns = [
        { name: 'Name', valuePath: 'name', cell: CellText },
        { name: 'Status', valuePath: 'status', cell: CellTag, cellArgs: { variant: 'success' } },
      ];
      const { rerender } = renderWithServices(<DataTable columns={columns} rows={[{ id: '1', name: 'Ada', status: '' }]} />);
      await flush();
      expect(el('tbody [data-test-wu-cell-text]').textContent).toBe('Ada');
      expect(all('tbody [data-test-wu-cell-empty]')).toHaveLength(1);

      rerender(<DataTable columns={columns} rows={[{ id: '1', name: 'Ada', status: 'Active' }]} />);
      await flush();
      expect(el('tbody [data-test-wu-cell-tag]').className).toBe('wu-tag success max-w-full');
    });

    test('a dispatched cell gets the stacked label unless the column skips it', () => {
      columns = [
        { name: 'Name', valuePath: 'name', cell: CellText, stackedLabel: false },
        { name: 'Email', valuePath: 'email', cell: CellText },
      ];
      renderWithServices(<DataTable columns={columns} rows={[{ id: '1', name: 'Ada', email: 'ada@example.com' }]} />);

      expect(all('tbody .wu-table-label')).toHaveLength(1);
      expect(el('tbody .wu-table-label').textContent).toBe('Email');
    });

    test('a blank dispatched value is the kit empty marker beside its stacked label', () => {
      columns = [{ name: 'Email', valuePath: 'email', cell: CellText }];
      renderWithServices(<DataTable columns={columns} rows={[{ id: '1', email: null }]} stacked />);

      const cell = el('tbody .data-table__cell');
      expect([...cell.children].map((child) => child.className)).toEqual(['wu-table-label', 'text-muted wu-table-empty']);
      expect(el('tbody .wu-table-empty').textContent).toBe('-');
    });

    test('columns without a cell still go to children', () => {
      columns = [
        { name: 'Name', valuePath: 'name', cell: CellText },
        { name: 'Email', valuePath: 'email' },
      ];
      renderWithServices(
        <DataTable columns={columns} rows={[{ id: '1', name: 'Ada', email: 'ada@example.com' }]}>
          {(cell) => <span data-test-yielded={cell.key}>{String(cell.value)}</span>}
        </DataTable>,
      );

      expect(el('[data-test-yielded="email"]').textContent).toBe('ada@example.com');
      expect(document.querySelector('[data-test-yielded="name"]')).toBeNull();
      expect(el('tbody [data-test-wu-cell-text]').textContent).toBe('Ada');
    });
  });

  describe('column options', () => {
    beforeEach(() => {
      columns = [
        { name: 'Name', valuePath: 'name' },
        { name: 'Status', valuePath: 'status' },
      ];
    });

    test('no picker without showOptions', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} />);
      expect(document.querySelector(TRIGGER)).toBeNull();
    });

    test('no picker when every column is pinned', () => {
      renderWithServices(<DataTable columns={[{ name: 'Name', valuePath: 'name', isFixed: 'left' }]} rows={rows} pinColumns showOptions />);
      expect(document.querySelector(TRIGGER)).toBeNull();
    });

    test('the trigger renders inside the table shell by default, as a subtle md button with the sliders icon', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} showOptions />);

      expect(document.querySelector(`.data-table-shell__toolbar ${TRIGGER}`)).not.toBeNull();
      expect(el(TRIGGER).className).toBe('wu-btn subtle');
      expect(el(TRIGGER).textContent).toBe('Table options');
      expect(document.querySelector(`${TRIGGER} i.ph.ph-sliders-horizontal`)).not.toBeNull();
    });

    test('optionsSize reaches the trigger', () => {
      const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} showOptions optionsSize="sm" />);
      expect(el(TRIGGER).classList.contains('sm')).toBe(true);

      rerender(<DataTable columns={columns} rows={rows} showOptions optionsSize="xl" />);
      expect(el(TRIGGER).classList.contains('lg')).toBe(true);

      rerender(<DataTable columns={columns} rows={rows} showOptions optionsSize="huge" />);
      expect(el(TRIGGER).className).toBe('wu-btn subtle');
    });

    test('optionsTarget renders the trigger into that element and still toggles columns', () => {
      renderWithServices(
        <>
          <div id="table-options-slot" data-test-slot="" />
          <DataTable columns={columns} rows={rows} showOptions optionsTarget="table-options-slot" />
          <LayerHost />
        </>,
      );

      expect(document.querySelector(`[data-test-slot] ${TRIGGER}`)).not.toBeNull();
      expect(document.querySelector('.data-table-shell__toolbar')).toBeNull();
      expect(all(TRIGGER)).toHaveLength(1);

      fireEvent.click(el(TRIGGER));
      fireEvent.click(el(`${TOGGLE('status')} input`));
      expect(headerTexts()).toEqual(['Name']);
    });

    test('a missing optionsTarget element falls back to the shell', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} showOptions optionsTarget="no-such-element" />);
      expect(document.querySelector(`.data-table-shell__toolbar ${TRIGGER}`)).not.toBeNull();
    });

    test('an optionsTarget element registered after the table still receives the trigger', () => {
      function Page() {
        const [host, setHost] = useState<HTMLDivElement | null>(null);
        return (
          <>
            <DataTable columns={columns} rows={rows} showOptions optionsTarget={host} />
            <div ref={setHost} data-test-late-slot="" />
          </>
        );
      }
      renderWithServices(<Page />);

      expect(document.querySelector(`[data-test-late-slot] ${TRIGGER}`)).not.toBeNull();
      expect(document.querySelector('.data-table-shell__toolbar')).toBeNull();
      expect(all(TRIGGER)).toHaveLength(1);
    });

    test('the panel is closed until the trigger is clicked, then titled Columns with one checked item per column', () => {
      renderWithServices(
        <>
          <DataTable columns={columns} rows={rows} showOptions />
          <LayerHost />
        </>,
      );
      expect(document.querySelector('[data-test-wu-data-table-columns]')).toBeNull();

      fireEvent.click(el(TRIGGER));

      expect(el('[data-test-wu-popover-title]').textContent).toBe('Columns');
      expect(el('[data-test-wu-data-table-columns]').className).toBe('data-table-options');
      expect(all('[data-test-wu-data-table-columns] [data-test-wu-checkbox]')).toHaveLength(2);
      for (const [key, name] of [
        ['name', 'Name'],
        ['status', 'Status'],
      ]) {
        expect(el(TOGGLE(key!)).classList.contains('wu-dropdown-item')).toBe(true);
        expect(el(`${TOGGLE(key!)} .wu-checkbox-label`).textContent).toBe(name);
        expect(el<HTMLInputElement>(`${TOGGLE(key!)} input`).checked).toBe(true);
      }
    });

    test('pinned columns and the checkbox column are left out of the list', () => {
      columns = [
        { name: 'Name', valuePath: 'name', isFixed: 'left' },
        { name: 'Status', valuePath: 'status' },
      ];
      const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} pinColumns showOptions onSelect={() => {}} />);
      fireEvent.click(el(TRIGGER));
      expect(document.querySelector(TOGGLE('name'))).toBeNull();
      expect(document.querySelector(TOGGLE('__select__'))).toBeNull();
      expect(document.querySelector(TOGGLE('status'))).not.toBeNull();

      rerender(<DataTable columns={columns} rows={rows} showOptions onSelect={() => {}} />);
      expect(document.querySelector(TOGGLE('__select__')), 'not even when unpinned').toBeNull();
      expect(document.querySelector(TOGGLE('name'))).not.toBeNull();
    });

    test('a toggle hides its column, unchecks, and shows it again', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} showOptions />);
      fireEvent.click(el(TRIGGER));

      fireEvent.click(el(`${TOGGLE('status')} input`));
      expect(headerTexts()).toEqual(['Name']);
      expect(el<HTMLInputElement>(`${TOGGLE('status')} input`).checked).toBe(false);

      fireEvent.click(el(`${TOGGLE('status')} input`));
      expect(headerTexts()).toEqual(['Name', 'Status']);
      expect(el<HTMLInputElement>(`${TOGGLE('status')} input`).checked).toBe(true);
    });

    test('no reset item or separator without tableId', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} showOptions />);
      fireEvent.click(el(TRIGGER));
      expect(document.querySelector('[data-test-wu-data-table-reset]')).toBeNull();
      expect(document.querySelector('[data-test-wu-popover-body] .wu-dropdown-separator')).toBeNull();
    });

    test('with tableId a reset item restores the columns and clears the saved layout', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} showOptions tableId="options-test" />);
      fireEvent.click(el(TRIGGER));

      expect(document.querySelector('[data-test-wu-popover-body] hr.wu-dropdown-separator')).not.toBeNull();
      const reset = el('[data-test-wu-data-table-reset]');
      expect(reset.className).toBe('wu-dropdown-item');
      expect(reset.getAttribute('type')).toBe('button');
      expect(el('[data-test-wu-data-table-reset] .wu-dropdown-icon').getAttribute('aria-hidden')).toBe('true');
      expect(document.querySelector('[data-test-wu-data-table-reset] .wu-dropdown-icon i.ph.ph-arrow-counter-clockwise')).not.toBeNull();
      expect(el('[data-test-wu-data-table-reset] .wu-dropdown-label').textContent).toBe('Reset columns');

      fireEvent.click(el(`${TOGGLE('status')} input`));
      expect(headerTexts()).toEqual(['Name']);
      expect(saved('options-test')).toEqual({ order: ['name', 'status'], hidden: ['status'], widths: {} });

      fireEvent.click(el('[data-test-wu-data-table-reset]'));
      expect(headerTexts()).toEqual(['Name', 'Status']);
      expect(saved('options-test')).toBeNull();
    });

    test('the selection column width is never saved', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} showOptions tableId="with-select" onSelect={() => {}} />);
      fireEvent.click(el(TRIGGER));
      fireEvent.click(el(`${TOGGLE('status')} input`));
      expect(saved('with-select').hidden).toEqual(['status']);
      expect(saved('with-select').widths).toEqual({});
    });
  });

  describe('saved layout', () => {
    test('a saved layout keeps pinned columns at their edges and places new columns in line', () => {
      localStorage.setItem('woven-table-layout-test', JSON.stringify({ order: ['id', 'email', 'name'], hidden: [], widths: {} }));
      columns = [
        { name: 'Name', valuePath: 'name', isFixed: 'left' },
        { name: 'Email', valuePath: 'email' },
        { name: 'Added by', valuePath: 'createdBy' },
        { name: 'Actions', valuePath: 'id', isFixed: 'right' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} pinColumns tableId="layout-test" />);

      expect(headerTexts()).toEqual(['Name', 'Email', 'Added by', 'Actions']);
    });

    test('a saved layout restores hidden columns and widths, ignoring unknown keys and bad widths', () => {
      localStorage.setItem(
        'woven-table-units',
        JSON.stringify({ order: ['name', 'status', 'email'], hidden: ['email', 'gone'], widths: { name: 300, status: 'wide', gone: 50 } }),
      );
      columns = [
        { name: 'Name', valuePath: 'name' },
        { name: 'Status', valuePath: 'status' },
        { name: 'Email', valuePath: 'email' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} tableId="units" />);

      expect(headerTexts()).toEqual(['Name', 'Status']);
      expect(all('thead th')[0]!.style.width).toBe('300px');
      expect(all('thead th')[1]!.style.width).toBe('');
    });

    test('a saved layout with missing parts falls back to the defaults', () => {
      localStorage.setItem('woven-table-thin', JSON.stringify({}));
      columns = [
        { name: 'Name', valuePath: 'name' },
        { name: 'Status', valuePath: 'status' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} tableId="thin" />);
      expect(headerTexts()).toEqual(['Name', 'Status']);
    });

    test('without tableId nothing is read or saved', () => {
      localStorage.setItem('woven-table-undefined', JSON.stringify({ order: ['status', 'name'], hidden: [], widths: {} }));
      columns = [
        { name: 'Name', valuePath: 'name' },
        { name: 'Status', valuePath: 'status' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} reorderable />);
      expect(headerTexts()).toEqual(['Name', 'Status']);

      fireEvent.keyDown(el('[data-test-wu-data-table-grab="name"]'), { key: 'ArrowRight' });
      expect(headerTexts()).toEqual(['Status', 'Name']);
      expect(saved('undefined')).toEqual({ order: ['status', 'name'], hidden: [], widths: {} });
    });

    test('a column added after the first render takes its place', () => {
      columns = [
        { name: 'Name', valuePath: 'name' },
        { name: 'Status', valuePath: 'status' },
      ];
      const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} />);
      rerender(<DataTable columns={[columns[0]!, { name: 'Email', valuePath: 'email' }, columns[1]!]} rows={rows} />);
      expect(headerTexts()).toEqual(['Name', 'Email', 'Status']);
    });
  });

  describe('pinned columns', () => {
    test('pinColumns pins columns at the start and end, several per side, with offsets and edge marks', () => {
      columns = [
        { name: 'Name', valuePath: 'name', isFixed: 'left', width: 120 },
        { name: 'Code', valuePath: 'code', isFixed: 'left' },
        { name: 'Status', valuePath: 'status' },
        { name: 'Actions', valuePath: 'id', isFixed: 'right', width: 80 },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} pinColumns onSelect={() => {}} />);

      const headers = all('thead th');
      expect(headers.map((th) => th.getAttribute('data-wu-pin'))).toEqual(['start', 'start', 'start', null, 'end']);
      expect(headers.map((th) => th.getAttribute('data-wu-pin-edge'))).toEqual([null, null, 'true', null, 'true']);
      expect(headers.map((th) => th.style.insetInlineStart)).toEqual(['0px', '48px', '168px', '', '']);
      expect(headers[4]!.style.insetInlineEnd).toBe('0px');
      expect(headers.map((th) => th.style.width)).toEqual(['48px', '120px', '150px', '', '80px']);
      expect(all(`${ROW('1')} td`).map((td) => td.getAttribute('data-wu-pin'))).toEqual(['start', 'start', 'start', null, 'end']);
    });

    test('without pinColumns isFixed is ignored', () => {
      columns = [
        { name: 'Name', valuePath: 'name', isFixed: 'left' },
        { name: 'Status', valuePath: 'status' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} onSelect={() => {}} />);
      expect(all('[data-wu-pin]')).toHaveLength(0);
    });

    test('an unknown isFixed word pins nothing', () => {
      renderWithServices(<DataTable columns={[{ name: 'Name', valuePath: 'name', isFixed: 'top' }]} rows={rows} pinColumns />);
      expect(all('[data-wu-pin]')).toHaveLength(0);
    });
  });

  describe('column reorder', () => {
    beforeEach(() => {
      columns = [
        { name: 'Name', valuePath: 'name' },
        { name: 'Status', valuePath: 'status' },
        { name: 'Email', valuePath: 'email' },
      ];
    });

    test('reorderable gives unpinned headers a grab button described by the instructions', () => {
      const { rerender } = renderWithServices(
        <DataTable columns={[{ ...columns[0]!, isFixed: 'left' }, columns[1]!, columns[2]!]} rows={rows} reorderable pinColumns onSelect={() => {}} />,
      );

      expect(all('[data-test-wu-data-table-grab]').map((grab) => grab.getAttribute('data-test-wu-data-table-grab'))).toEqual(['status', 'email']);
      const grab = el('[data-test-wu-data-table-grab="status"]');
      expect(grab.getAttribute('aria-label')).toBe('Move column Status');
      expect(grab.className).toBe('data-table__grab');
      expect(document.getElementById(grab.getAttribute('aria-describedby')!)!.textContent).toBe('Arrow keys move it one place.');

      rerender(<DataTable columns={columns} rows={rows} />);
      expect(all('[data-test-wu-data-table-grab]')).toHaveLength(0);
    });

    test('arrow keys on a grab button move the column one place and save the order', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} reorderable tableId="keys" />);
      const grab = () => el('[data-test-wu-data-table-grab="name"]');

      fireEvent.keyDown(grab(), { key: 'ArrowRight' });
      expect(headerTexts()).toEqual(['Status', 'Name', 'Email']);
      expect(saved('keys').order).toEqual(['status', 'name', 'email']);

      fireEvent.keyDown(grab(), { key: 'ArrowLeft' });
      fireEvent.keyDown(grab(), { key: 'ArrowLeft' });
      expect(headerTexts(), 'nothing moves past the start').toEqual(['Name', 'Status', 'Email']);

      fireEvent.keyDown(grab(), { key: 'Enter' });
      expect(headerTexts()).toEqual(['Name', 'Status', 'Email']);
    });

    test('a move keeps a hidden column in its slot', () => {
      localStorage.setItem('woven-table-hide', JSON.stringify({ order: ['name', 'email', 'status'], hidden: ['email'], widths: {} }));
      renderWithServices(<DataTable columns={columns} rows={rows} reorderable tableId="hide" />);
      expect(headerTexts()).toEqual(['Name', 'Status']);

      fireEvent.keyDown(el('[data-test-wu-data-table-grab="name"]'), { key: 'ArrowRight' });
      expect(headerTexts()).toEqual(['Status', 'Name']);
      expect(saved('hide')).toEqual({ order: ['status', 'email', 'name'], hidden: ['email'], widths: {} });
    });

    test('under right to left the arrow keys follow the reading direction', () => {
      renderWithServices(
        <div dir="rtl">
          <DataTable columns={columns} rows={rows} reorderable />
        </div>,
      );
      fireEvent.keyDown(el('[data-test-wu-data-table-grab="name"]'), { key: 'ArrowLeft' });
      expect(headerTexts()).toEqual(['Status', 'Name', 'Email']);
      fireEvent.keyDown(el('[data-test-wu-data-table-grab="name"]'), { key: 'ArrowRight' });
      expect(headerTexts()).toEqual(['Name', 'Status', 'Email']);
    });

    test('dragging a header onto another moves it there, shows the drop line, and saves the order', async () => {
      renderWithServices(<DataTable columns={columns} rows={rows} reorderable tableId="drag" />);

      const release = await pointerDrag(el('[data-test-wu-data-table-grab="name"]'), { x: 10, y: 20 }, { x: 250, y: 20 });
      expect(el('th[data-wu-key="email"]').getAttribute('data-wu-drop')).toBe('after');
      expect(el('.data-table__ghost').textContent).toBe('Name');
      await release();
      await flush(50);

      expect(headerTexts()).toEqual(['Status', 'Email', 'Name']);
      expect(saved('drag').order).toEqual(['status', 'email', 'name']);
      expect(all('[data-wu-drop]')).toHaveLength(0);
    });

    test('a drag back onto an earlier header drops before it; a drop on itself changes nothing', async () => {
      renderWithServices(<DataTable columns={columns} rows={rows} reorderable />);

      let release = await pointerDrag(el('[data-test-wu-data-table-grab="email"]'), { x: 210, y: 20 }, { x: 20, y: 20 });
      expect(el('th[data-wu-key="name"]').getAttribute('data-wu-drop')).toBe('before');
      await release();
      await flush(50);
      expect(headerTexts()).toEqual(['Email', 'Name', 'Status']);

      release = await pointerDrag(el('[data-test-wu-data-table-grab="name"]'), { x: 110, y: 20 }, { x: 130, y: 20 });
      expect(all('[data-wu-drop]')).toHaveLength(0);
      await release();
      await flush(50);
      expect(headerTexts()).toEqual(['Email', 'Name', 'Status']);
    });

    test('a canceled drag changes nothing', async () => {
      renderWithServices(<DataTable columns={columns} rows={rows} reorderable />);

      await pointerDrag(el('[data-test-wu-data-table-grab="name"]'), { x: 10, y: 20 }, { x: 250, y: 20 });
      await act(async () => {
        document.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1 }));
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      expect(headerTexts()).toEqual(['Name', 'Status', 'Email']);
      expect(all('[data-wu-drop]')).toHaveLength(0);
    });
  });

  test('moveKey leaves the order alone for a missing key or a move onto itself', () => {
    const order = ['a', 'b', 'c'];
    expect(moveKey(order, 'a', 'a')).toBe(order);
    expect(moveKey(order, 'x', 'b')).toBe(order);
    expect(moveKey(order, 'a', 'x')).toBe(order);
    expect(moveKey(order, 'a', 'c')).toEqual(['b', 'c', 'a']);
  });

  describe('column resize', () => {
    test('every resizable column has a focusable separator; isResizable false has none', () => {
      columns = [
        { name: 'Name', valuePath: 'name', width: 150, minWidth: 80 },
        { name: 'Status', valuePath: 'status', isResizable: false },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} />);

      const handle = el('[data-test-wu-data-table-resize="name"]');
      expect(handle.getAttribute('role')).toBe('separator');
      expect(handle.getAttribute('aria-orientation')).toBe('vertical');
      expect(handle.getAttribute('aria-label')).toBe('Resize Name');
      expect(handle.getAttribute('aria-valuenow')).toBe('150');
      expect(handle.getAttribute('aria-valuemin')).toBe('80');
      expect(handle.getAttribute('tabindex')).toBe('0');
      expect(handle.className).toBe('data-table__resize');
      expect(document.querySelector('[data-test-wu-data-table-resize="status"]')).toBeNull();
    });

    test('arrow keys resize by steps, never below minWidth, and save the width', () => {
      columns = [
        { name: 'Name', valuePath: 'name', width: 100, minWidth: 95 },
        { name: 'Status', valuePath: 'status' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} tableId="sized" />);
      const handle = () => el('[data-test-wu-data-table-resize="name"]');

      fireEvent.keyDown(handle(), { key: 'ArrowRight' });
      expect(el('th[data-wu-key="name"]').style.width).toBe('110px');
      expect(saved('sized').widths).toEqual({ name: 110 });

      fireEvent.keyDown(handle(), { key: 'ArrowLeft' });
      fireEvent.keyDown(handle(), { key: 'ArrowLeft' });
      expect(el('th[data-wu-key="name"]').style.width).toBe('95px');

      fireEvent.keyDown(handle(), { key: 'Home' });
      expect(el('th[data-wu-key="name"]').style.width).toBe('95px');
    });

    test('a column without a width is measured before its first resize', () => {
      columns = [
        { name: 'Name', valuePath: 'name' },
        { name: 'Status', valuePath: 'status' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} tableId="measured" />);
      expect(el('th[data-wu-key="status"]').style.width).toBe('');

      fireEvent.keyDown(el('[data-test-wu-data-table-resize="status"]'), { key: 'ArrowRight' });
      expect(el('th[data-wu-key="status"]').style.width).toBe('110px');
      expect(saved('measured').widths).toEqual({ status: 110 });
    });

    test('a header that measures zero wide resizes from the model width', () => {
      columns = [
        { name: 'Name', valuePath: 'name' },
        { name: 'Status', valuePath: 'status' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} tableId="unmeasured" />);
      HTMLElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;

      fireEvent.keyDown(el('[data-test-wu-data-table-resize="status"]'), { key: 'ArrowRight' });
      expect(el('th[data-wu-key="status"]').style.width, 'no zero width was recorded first').toBe('160px');
      expect(saved('unmeasured').widths).toEqual({ status: 160 });
    });

    test('under right to left ArrowLeft grows the column', () => {
      renderWithServices(<DataTable columns={[{ name: 'Name', valuePath: 'name', width: 100 }]} rows={rows} dir="rtl" />);
      fireEvent.keyDown(el('[data-test-wu-data-table-resize="name"]'), { key: 'ArrowLeft' });
      expect(el('th[data-wu-key="name"]').style.width).toBe('110px');
    });

    test('dragging the handle resizes the column and saves its new width when the drag ends', async () => {
      columns = [
        { name: 'Name', valuePath: 'name', width: 100 },
        { name: 'Status', valuePath: 'status' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} tableId="dragged" />);
      const handle = el('[data-test-wu-data-table-resize="name"]');

      fireEvent.mouseDown(handle, { clientX: 100 });
      expect(handle.getAttribute('data-wu-resizing')).toBe('true');
      fireEvent.mouseMove(document, { clientX: 180 });
      await flush(20);
      expect(el('th[data-wu-key="name"]').style.width).toBe('180px');
      expect(saved('dragged'), 'not saved while dragging').toBeNull();

      fireEvent.mouseUp(document, { clientX: 180 });
      await flush(20);
      expect(saved('dragged').widths.name).toBe(180);
      expect(handle.hasAttribute('data-wu-resizing')).toBe(false);
    });

    test('a touch drag resizes too, and right to left drags grow toward the left', async () => {
      renderWithServices(<DataTable columns={[{ name: 'Name', valuePath: 'name' }]} rows={rows} dir="rtl" />);
      const handle = el('[data-test-wu-data-table-resize="name"]');

      fireEvent.touchStart(handle, { touches: [{ clientX: 100 }] });
      fireEvent.touchMove(document, { touches: [{ clientX: 50 }] });
      fireEvent.touchEnd(document, { touches: [] });
      await flush(20);

      expect(el('th[data-wu-key="name"]').style.width).toBe('150px');
    });
  });

  describe('tree', () => {
    const treeRows = () => [
      { id: 'p', name: 'Parent', children: [{ id: 'c', name: 'Child' }] },
      { id: 'q', name: 'Closed', isCollapsed: true, children: [{ id: 'd', name: 'Hidden' }] },
      { id: 'l', name: 'Leaf' },
    ];

    test('tree nests children and a row with isCollapsed starts closed', () => {
      renderWithServices(<DataTable columns={columns} rows={treeRows()} tree />);

      expect(el('.data-table').classList.contains('data-table--tree')).toBe(true);
      expect(el(ROW('c')).getAttribute('data-wu-child')).toBe('true');
      expect(el(ROW('p')).hasAttribute('data-wu-child')).toBe(false);
      expect(document.querySelector(ROW('d')), 'collapsed children stay hidden').toBeNull();
      expect(el(`${ROW('c')} .data-table__lead`).style.getPropertyValue('--data-table-depth')).toBe('1');
      expect(document.querySelector(`${ROW('l')} .data-table__expand-space`)).not.toBeNull();
    });

    test('the expand toggle opens and closes a parent', () => {
      renderWithServices(<DataTable columns={columns} rows={treeRows()} tree />);
      const toggle = (id: string) => el(`[data-test-wu-data-table-expand="${id}"]`);

      expect(toggle('p').className).toBe('wu-table-expand');
      expect(toggle('p').getAttribute('aria-expanded')).toBe('true');
      expect(toggle('q').getAttribute('aria-expanded')).toBe('false');

      fireEvent.click(toggle('q'));
      expect(document.querySelector(ROW('d'))).not.toBeNull();
      fireEvent.click(toggle('p'));
      expect(document.querySelector(ROW('c'))).toBeNull();
      expect(toggle('p').getAttribute('aria-expanded')).toBe('false');
    });

    test('children receive depth, hasChildren and isCollapsed', () => {
      const seen: string[] = [];
      renderWithServices(
        <DataTable columns={columns} rows={treeRows()} tree>
          {(cell) => {
            seen.push(`${cell.row.id}:${cell.depth}:${cell.hasChildren}:${cell.isCollapsed}`);
            return String(cell.value);
          }}
        </DataTable>,
      );
      expect(seen).toEqual(['p:0:true:false', 'c:1:false:false', 'q:0:true:true', 'l:0:false:false']);
    });

    test('without tree a children array is ignored', () => {
      renderWithServices(<DataTable columns={columns} rows={treeRows()} />);
      expect(rowIds()).toEqual(['p', 'q', 'l']);
      expect(document.querySelector('.wu-table-expand')).toBeNull();
    });
  });

  describe('right to left', () => {
    test('dir="rtl" marks the shell and keeps the columns in reading order', () => {
      columns = [
        { name: 'Name', valuePath: 'name' },
        { name: 'Status', valuePath: 'status' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} dir="rtl" />);

      expect(el('.data-table-shell').getAttribute('dir')).toBe('rtl');
      expect(headerTexts()).toEqual(['Name', 'Status']);
    });

    test('dir="ltr" is set as given, and an unknown word inherits the page direction', () => {
      const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} dir="ltr" />);
      expect(el('.data-table-shell').getAttribute('dir')).toBe('ltr');

      rerender(<DataTable columns={columns} rows={rows} dir="sideways" />);
      expect(el('.data-table-shell').hasAttribute('dir')).toBe(false);
    });
  });

  describe('row reorder', () => {
    beforeEach(() => {
      rows = [
        { id: '1', name: 'One' },
        { id: '2', name: 'Two' },
        { id: '3', name: 'Three' },
      ];
    });

    test('onRowReorder gives each row a grab button in its first cell', () => {
      renderWithServices(<DataTable columns={columns} rows={rows} onRowReorder={() => {}} onSelect={() => {}} />);

      const grab = el(`${ROW('1')} [data-test-wu-data-table-row-grab="1"]`);
      expect(grab.closest('td')!.classList.contains('wu-table-select')).toBe(false);
      expect(grab.getAttribute('aria-label')).toBe('Move row');
      expect(document.getElementById(grab.getAttribute('aria-describedby')!)!.textContent).toBe('Arrow keys move it one place.');
    });

    test('arrow up and down move a row through onRowReorder', () => {
      const onRowReorder = vi.fn();
      renderWithServices(<DataTable columns={columns} rows={rows} onRowReorder={onRowReorder} />);

      fireEvent.keyDown(el('[data-test-wu-data-table-row-grab="1"]'), { key: 'ArrowDown' });
      fireEvent.keyDown(el('[data-test-wu-data-table-row-grab="1"]'), { key: 'ArrowUp' });
      fireEvent.keyDown(el('[data-test-wu-data-table-row-grab="3"]'), { key: 'ArrowUp' });
      fireEvent.keyDown(el('[data-test-wu-data-table-row-grab="3"]'), { key: 'ArrowRight' });

      expect(onRowReorder.mock.calls.map(([next]) => next.map((row: DataTableRow) => row.id))).toEqual([['2', '1', '3'], ['1', '3', '2']]);
      expect(rowIds(), 'the table never reorders rows itself').toEqual(['1', '2', '3']);
    });

    test('a click on the grab button is not a row click', () => {
      const onRowClick = vi.fn();
      renderWithServices(<DataTable columns={columns} rows={rows} onRowReorder={() => {}} onRowClick={onRowClick} />);
      fireEvent.click(el('[data-test-wu-data-table-row-grab="1"]'));
      expect(onRowClick).not.toHaveBeenCalled();
    });

    test('no row grab while sorted or on a tree', () => {
      const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} sortable onRowReorder={() => {}} />);
      fireEvent.click(el(SORT('name')));
      expect(all('[data-test-wu-data-table-row-grab]')).toHaveLength(0);

      rerender(<DataTable columns={columns} rows={rows} tree onRowReorder={() => {}} />);
      expect(all('[data-test-wu-data-table-row-grab]')).toHaveLength(0);
    });

    test('dragging a row onto another reports the new order', async () => {
      const onRowReorder = vi.fn();
      renderWithServices(<DataTable columns={columns} rows={rows} onRowReorder={onRowReorder} />);

      const release = await pointerDrag(el('[data-test-wu-data-table-row-grab="1"]'), { x: 10, y: 60 }, { x: 10, y: 140 });
      expect(el(ROW('3')).getAttribute('data-wu-drop')).toBe('after');
      expect(el('.data-table__ghost').textContent).toBe('One');
      await release();
      await flush(50);

      expect(onRowReorder.mock.calls.map(([next]) => next.map((row: DataTableRow) => row.id))).toEqual([['2', '3', '1']]);
    });
  });

  describe('inline edit', () => {
    const cellOf = (id: string, nth = 1) => el(`${ROW(id)} td:nth-child(${nth}) .data-table__cell`);
    const input = () => el<HTMLInputElement>(`${EDITOR} input`);
    const where = () => {
      const editor = document.querySelector<HTMLElement>(EDITOR);
      return editor ? `${editor.closest('tr')!.getAttribute('data-test-wu-data-table-row')}:${editor.dataset.key}` : null;
    };
    const type = (value: string) => fireEvent.input(input(), { target: { value } });

    test('onCellEdit opens the editor on double click and reports a changed value', async () => {
      const onCellEdit = vi.fn();
      columns = [{ name: 'Name', valuePath: 'name', editable: 'text' }];
      renderWithServices(<DataTable columns={columns} rows={rows} onCellEdit={onCellEdit} />);

      expect(cellOf('1').getAttribute('data-wu-editable')).toBe('true');
      fireEvent.doubleClick(cellOf('1'));
      expect(input().value).toBe('Live');
      await flush();
      expect(document.activeElement, 'the editor takes focus').toBe(input());
      fireEvent.keyDown(input(), { key: 'Enter' });
      expect(onCellEdit, 'an unchanged value is not reported').not.toHaveBeenCalled();

      fireEvent.doubleClick(cellOf('1'));
      type('Running');
      fireEvent.keyDown(input(), { key: 'Enter' });

      expect(onCellEdit.mock.calls.map(([row, key, value]) => [row.id, key, value])).toEqual([['1', 'name', 'Running']]);
      expect(document.querySelector(EDITOR), 'the editor closes').toBeNull();
    });

    test('without onCellEdit, or on a column without a known editor, a double click does nothing', () => {
      columns = [
        { name: 'Name', valuePath: 'name', editable: 'text' },
        { name: 'Status', valuePath: 'status', editable: 'color' },
      ];
      const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} />);
      expect(cellOf('1').hasAttribute('data-wu-editable')).toBe(false);
      fireEvent.doubleClick(cellOf('1'));
      expect(document.querySelector(EDITOR)).toBeNull();

      rerender(<DataTable columns={columns} rows={rows} onCellEdit={() => {}} />);
      expect(cellOf('1', 2).hasAttribute('data-wu-editable')).toBe(false);
      fireEvent.doubleClick(cellOf('1', 2));
      expect(document.querySelector(EDITOR)).toBeNull();
    });

    test('a number editor reports numbers, an emptied cell reports null, and Escape cancels', () => {
      const onCellEdit = vi.fn();
      columns = [{ name: 'Age', valuePath: 'age', editable: 'number', numeric: true }];
      renderWithServices(<DataTable columns={columns} rows={[{ id: '1', age: 5 }, { id: '2' }]} onCellEdit={onCellEdit} />);

      fireEvent.doubleClick(cellOf('1'));
      expect(input().getAttribute('type')).toBe('number');
      type('7');
      fireEvent.keyDown(input(), { key: 'Enter' });

      fireEvent.doubleClick(cellOf('1'));
      type('');
      fireEvent.keyDown(input(), { key: 'Enter' });

      fireEvent.doubleClick(cellOf('1'));
      type('9');
      fireEvent.keyDown(input(), { key: 'Escape' });

      fireEvent.doubleClick(cellOf('2'));
      expect(input().value, 'an empty cell starts empty').toBe('');
      fireEvent.keyDown(input(), { key: 'Enter' });

      expect(onCellEdit.mock.calls.map(([row, key, value]) => [row.id, key, value])).toEqual([
        ['1', 'age', 7],
        ['1', 'age', null],
      ]);
      expect(document.querySelector(EDITOR), 'Escape closes the editor').toBeNull();
    });

    test('Tab and Shift+Tab move the editor through editable cells across rows', () => {
      const onCellEdit = vi.fn();
      columns = [
        { name: 'Name', valuePath: 'name', editable: 'text' },
        { name: 'Note', valuePath: 'note' },
        { name: 'Age', valuePath: 'age', editable: 'number' },
      ];
      rows = [
        { id: '1', name: 'Live', age: 5 },
        { id: '2', name: 'Dead', age: 6 },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} onCellEdit={onCellEdit} />);

      fireEvent.doubleClick(cellOf('1'));
      type('Running');
      fireEvent.keyDown(input(), { key: 'Tab' });
      expect(where(), 'Tab commits and moves to the next editable cell').toBe('1:age');

      fireEvent.keyDown(input(), { key: 'Tab' });
      expect(where(), 'past the last column it wraps to the next row').toBe('2:name');

      fireEvent.keyDown(input(), { key: 'Tab', shiftKey: true });
      expect(where(), 'Shift+Tab wraps back to the previous row').toBe('1:age');

      fireEvent.keyDown(input(), { key: 'Tab' });
      fireEvent.keyDown(input(), { key: 'Tab' });
      expect(where()).toBe('2:age');
      fireEvent.keyDown(input(), { key: 'Tab' });
      expect(where(), 'Tab on the last cell closes the editor').toBeNull();

      fireEvent.doubleClick(cellOf('1'));
      fireEvent.keyDown(input(), { key: 'Tab', shiftKey: true });
      expect(where(), 'Shift+Tab on the first cell closes the editor').toBeNull();

      expect(onCellEdit.mock.calls.map(([row, key, value]) => [row.id, key, value])).toEqual([['1', 'name', 'Running']]);
    });

    test('Tab follows the sorted display order', () => {
      columns = [{ name: 'Name', valuePath: 'name', editable: 'text' }];
      rows = [
        { id: '1', name: 'Beta' },
        { id: '2', name: 'Alpha' },
      ];
      renderWithServices(<DataTable columns={columns} rows={rows} sortable onCellEdit={() => {}} />);
      fireEvent.click(el(SORT('name')));

      fireEvent.doubleClick(cellOf('2'));
      fireEvent.keyDown(input(), { key: 'Tab' });
      expect(where()).toBe('1:name');
    });

    test('other keys in the editor are left alone', () => {
      columns = [{ name: 'Name', valuePath: 'name', editable: 'text' }];
      renderWithServices(<DataTable columns={columns} rows={rows} onCellEdit={() => {}} />);
      fireEvent.doubleClick(cellOf('1'));
      fireEvent.keyDown(input(), { key: 'a' });
      expect(where()).toBe('1:name');
    });

    test('focus leaving a text editor commits it; focus moving inside it does not', () => {
      const onCellEdit = vi.fn();
      columns = [{ name: 'Name', valuePath: 'name', editable: 'text' }];
      renderWithServices(
        <>
          <DataTable columns={columns} rows={rows} onCellEdit={onCellEdit} />
          <button type="button" data-test-outside="">
            Outside
          </button>
        </>,
      );

      fireEvent.doubleClick(cellOf('1'));
      type('Running');
      fireEvent.blur(input(), { relatedTarget: el(EDITOR) });
      expect(where()).toBe('1:name');

      fireEvent.blur(input(), { relatedTarget: el('[data-test-outside]') });
      expect(where()).toBeNull();
      expect(onCellEdit.mock.calls.map(([row, key, value]) => [row.id, key, value])).toEqual([['1', 'name', 'Running']]);
    });

    test('a select editor commits on pick, cancels on Tab, and stays open while focus is in its menu', async () => {
      const onCellEdit = vi.fn();
      columns = [
        { name: 'Name', valuePath: 'name', editable: 'text' },
        { name: 'Status', valuePath: 'status', editable: 'select', options: ['COMPLETED', 'CANCELLED'] },
      ];
      renderWithServices(
        <>
          <DataTable columns={columns} rows={rows} onCellEdit={onCellEdit} />
          <button type="button" data-test-outside="">
            Outside
          </button>
          <LayerHost />
        </>,
      );
      const option = (label: string) => all('[data-test-wu-dropdown-item]').find((item) => item.textContent!.trim() === label)!;

      fireEvent.doubleClick(cellOf('1', 2));
      await flush();
      await flush();
      expect(option('CANCELLED'), 'the editor opens its menu').toBeTruthy();
      fireEvent.blur(input(), { relatedTarget: option('CANCELLED') });
      expect(where(), 'focus in the hosted menu keeps the editor').toBe('1:status');

      fireEvent.click(option('CANCELLED'));
      expect(onCellEdit.mock.calls.map(([row, key, value]) => [row.id, key, value])).toEqual([['1', 'status', 'CANCELLED']]);
      expect(where()).toBeNull();

      fireEvent.doubleClick(cellOf('1', 2));
      fireEvent.keyDown(input(), { key: 'Tab' });
      expect(where(), 'Tab moves on to the next row').toBe('2:name');

      fireEvent.blur(input(), { relatedTarget: el('[data-test-outside]') });
      expect(where(), 'focus leaving an unchanged text editor closes it').toBeNull();

      fireEvent.doubleClick(cellOf('1', 2));
      fireEvent.blur(input(), { relatedTarget: el('[data-test-outside]') });
      expect(where(), 'focus leaving a select editor cancels it').toBeNull();

      fireEvent.doubleClick(cellOf('1', 2));
      fireEvent.blur(input(), { relatedTarget: null });
      expect(where(), 'focus leaving to nowhere cancels too').toBeNull();

      expect(onCellEdit).toHaveBeenCalledTimes(1);
    });

    test('a search editor shows the current label and commits the picked record', async () => {
      const onCellEdit = vi.fn();
      columns = [
        { name: 'Owner', valuePath: 'owner', editable: 'search', onSearch: async () => [{ id: 'u2', name: 'Cara' }, 'Dee'] },
        { name: 'Agent', valuePath: 'agent', editable: 'search', labelKey: 'label' },
      ];
      rows = [
        { id: '1', owner: { id: 'u1', name: 'Ann' }, agent: { label: 'Kim' } },
        { id: '2', owner: 'Bob' },
        { id: '3', owner: { id: 'u3' } },
      ];
      renderWithServices(
        <>
          <DataTable columns={columns} rows={rows} onCellEdit={onCellEdit} />
          <button type="button" data-test-outside="">
            Outside
          </button>
          <LayerHost />
        </>,
      );
      const shown = () => [input().value, input().placeholder];

      fireEvent.doubleClick(cellOf('2'));
      expect(shown()).toContain('Bob');
      fireEvent.blur(input(), { relatedTarget: el('[data-test-outside]') });

      fireEvent.doubleClick(cellOf('3'));
      expect(shown()).toContain('');
      fireEvent.keyDown(input(), { key: 'Escape' });
      expect(where(), 'Escape cancels a search editor').toBeNull();

      fireEvent.doubleClick(cellOf('1', 2));
      expect(shown(), 'labelKey picks the label').toContain('Kim');
      fireEvent.keyDown(input(), { key: 'Escape' });

      fireEvent.doubleClick(cellOf('1'));
      expect(shown(), 'an object cell shows its label key').toContain('Ann');
      await flush();
      fireEvent.input(input(), { target: { value: 'Ca' } });
      await flush(300);
      await flush();
      expect(all('[data-test-wu-dropdown-item]').map((item) => item.textContent!.trim())).toEqual(['Cara', 'Dee']);
      fireEvent.click(all('[data-test-wu-dropdown-item]')[0]!);

      expect(onCellEdit.mock.calls.map(([row, key, value]) => [row.id, key, value])).toEqual([['1', 'owner', { id: 'u2', name: 'Cara' }]]);
    });

    test('a search editor without onSearch finds nothing', async () => {
      columns = [{ name: 'Agent', valuePath: 'agent', editable: 'search' }];
      renderWithServices(
        <>
          <DataTable columns={columns} rows={[{ id: '1', agent: 'Kim' }]} onCellEdit={() => {}} />
          <LayerHost />
        </>,
      );
      fireEvent.doubleClick(cellOf('1'));
      await flush();
      fireEvent.input(input(), { target: { value: 'Ki' } });
      await flush(300);
      await flush();
      expect(all('[data-test-wu-dropdown-item]')).toHaveLength(0);
    });

    test('a search editor on an empty cell shows no label, and a found record without the label key lists as blank', async () => {
      const onCellEdit = vi.fn();
      columns = [{ name: 'Owner', valuePath: 'owner', editable: 'search', onSearch: async () => [{ id: 'u9' }] }];
      renderWithServices(
        <>
          <DataTable columns={columns} rows={[{ id: '1' }]} onCellEdit={onCellEdit} />
          <LayerHost />
        </>,
      );
      fireEvent.doubleClick(cellOf('1'));
      await flush();
      expect(where()).toBe('1:owner');
      expect(input().value, 'an empty cell has no label').toBe('');

      fireEvent.input(input(), { target: { value: 'u9' } });
      await flush(300);
      await flush();
      expect(all('[data-test-wu-dropdown-item]').map((item) => item.textContent!.trim())).toEqual(['']);
      fireEvent.click(all('[data-test-wu-dropdown-item]')[0]!);
      expect(onCellEdit.mock.calls.map(([row, key, value]) => [row.id, key, value])).toEqual([['1', 'owner', { id: 'u9' }]]);
    });

    test('an edit whose row is gone commits nothing', async () => {
      const onCellEdit = vi.fn();
      columns = [
        { name: 'Name', valuePath: 'name', editable: 'text' },
        { name: 'Status', valuePath: 'status', editable: 'select', options: ['A'] },
      ];
      const { rerender } = renderWithServices(<DataTable columns={columns} rows={rows} onCellEdit={onCellEdit} />);
      fireEvent.doubleClick(cellOf('1'));
      await flush();
      rerender(<DataTable columns={columns} rows={[rows[1]!]} onCellEdit={onCellEdit} />);
      expect(where()).toBeNull();
      rerender(<DataTable columns={columns} rows={rows} onCellEdit={onCellEdit} />);
      await flush();
      expect(where(), 'the edit returns with its row').toBe('1:name');
      rerender(<DataTable columns={columns} rows={[rows[1]!]} onCellEdit={onCellEdit} />);
      rerender(<DataTable columns={columns} rows={rows} onCellEdit={onCellEdit} />);
      fireEvent.keyDown(input(), { key: 'Enter' });
      await flush();
      expect(onCellEdit).not.toHaveBeenCalled();
    });
  });
});
