import type { ComponentType } from 'react';
import type { DropdownEntry } from './dropdown';

export const SELECT_KEY = '__select__';
export const EDITORS = ['text', 'number', 'select', 'search'];

export interface DataTableRow {
  id: string | number;
  children?: DataTableRow[];
  isCollapsed?: boolean;
  [key: string]: unknown;
}

export interface DataTableCellProps<Row = DataTableRow> {
  value: unknown;
  row: Row;
  column: DataTableColumn<Row>;
}

export interface DataTableColumn<Row = DataTableRow> {
  name: string;
  valuePath: string;
  width?: number;
  minWidth?: number;
  isFixed?: 'left' | 'right' | (string & {});
  isSortable?: boolean;
  isResizable?: boolean;
  numeric?: boolean;
  editable?: 'text' | 'number' | 'select' | 'search' | (string & {});
  options?: DropdownEntry[];
  onSearch?: (term: string) => Promise<unknown[] | null | undefined> | unknown[] | null | undefined;
  labelKey?: string;
  cell?: ComponentType<DataTableCellProps<Row>>;
  cellArgs?: Record<string, unknown>;
  stackedLabel?: boolean;
}

export interface DataTableSort {
  valuePath: string;
  isAscending: boolean;
}

export interface DataTableCell<Row = DataTableRow> {
  key: string;
  value: unknown;
  row: Row;
  depth: number;
  hasChildren: boolean;
  isCollapsed: boolean;
}

export interface DataTableLayout {
  order: string[];
  hidden: string[];
  widths: Record<string, number>;
}

// Ember's `get(row, 'a.b')`: dotted paths walk nested objects.
export function getPath(source: unknown, path: string): unknown {
  let value: unknown = source;
  for (const part of path.split('.')) {
    if (value === null || value === undefined) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

// Known keys keep their order; a key missing from it goes after its nearest earlier neighbor in `defaults`.
export function placeKeys(order: string[], defaults: string[]): string[] {
  const known = new Set(defaults);
  const next = order.filter((key, index) => known.has(key) && order.indexOf(key) === index);
  defaults.forEach((key, index) => {
    if (next.includes(key)) return;
    const before = defaults
      .slice(0, index)
      .reverse()
      .find((other) => next.includes(other));
    next.splice(before ? next.indexOf(before) + 1 : 0, 0, key);
  });
  return next;
}

// Pinned columns hold their edge whatever a saved layout says.
export function pinToEdges(order: string[], edgeOf: (key: string) => 'start' | 'end' | undefined): string[] {
  return [
    ...order.filter((key) => edgeOf(key) === 'start'),
    ...order.filter((key) => !edgeOf(key)),
    ...order.filter((key) => edgeOf(key) === 'end'),
  ];
}

// Moves `key` to the slot of `target`; the keys between shift by one.
export function moveKey(order: string[], key: string, target: string): string[] {
  const from = order.indexOf(key);
  const to = order.indexOf(target);
  if (from < 0 || to < 0 || from === to) return order;
  const next = order.filter((item) => item !== key);
  next.splice(to, 0, key);
  return next;
}
