import { CellText } from '@wovenui/react/components/cell-text';
import { CellLink } from '@wovenui/react/components/cell-link';
import { CellPerson } from '@wovenui/react/components/cell-person';
import { CellNumber } from '@wovenui/react/components/cell-number';
import { CellTag } from '@wovenui/react/components/cell-tag';
import type { DataTableColumn } from '@wovenui/react/components/data-table';

export const columns: DataTableColumn[] = [
  {
    name: 'Reference',
    valuePath: 'reference',
    width: 120,
    isFixed: 'left',
    cell: CellLink,
    cellArgs: { href: (row: { id: string }) => `/react/docs/recipes/${row.id}` },
    stackedLabel: false,
  },
  { name: 'Tenant', valuePath: 'tenant', width: 200, cell: CellPerson },
  { name: 'Unit', valuePath: 'unit', width: 120, cell: CellText },
  { name: 'Type', valuePath: 'typeLabel', width: 130, cell: CellTag, cellArgs: { variant: 'info' } },
  { name: 'Status', valuePath: 'status', width: 130, cell: CellTag },
  { name: 'Rent', valuePath: 'rent', width: 130, numeric: true, cell: CellNumber },
  { name: 'Area (sq ft)', valuePath: 'area', width: 120, numeric: true, cell: CellNumber },
  { name: 'Start', valuePath: 'startDate', width: 130, cell: CellText },
  { name: 'Actions', valuePath: 'id', width: 100, isSortable: false, isResizable: false },
];
