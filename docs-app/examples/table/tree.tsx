import { Badge } from '@wovenui/react/components/badge';
import { DataTable } from '@wovenui/react/components/data-table';

const COLUMNS = [
  { name: 'Property', valuePath: 'name', width: 260 },
  { name: 'Type', valuePath: 'type', width: 140 },
  { name: 'Rent (USD)', valuePath: 'rent', width: 140, numeric: true },
];

const ROWS = [
  {
    id: 'p-1',
    name: 'Riverside Tower',
    type: 'Building',
    rent: 350000,
    children: [
      { id: 'p-1-a', name: 'Unit 204', type: 'Apartment', rent: 102000 },
      { id: 'p-1-b', name: 'Unit 512', type: 'Apartment', rent: 134400 },
    ],
  },
  {
    id: 'p-2',
    name: 'Maple Residence',
    type: 'Building',
    rent: 82800,
    isCollapsed: true,
    children: [{ id: 'p-2-a', name: 'Unit 118', type: 'Apartment', rent: 82800 }],
  },
  { id: 'p-3', name: 'Downtown Loft', type: 'Villa', rent: 117600 },
];

export default function TreeExample() {
  return (
    <DataTable columns={COLUMNS} rows={ROWS} tree>
      {(cell) =>
        cell.key === 'name' ? (
          <>
            {String(cell.value)}
            {cell.hasChildren && <Badge text={cell.isCollapsed ? 'collapsed' : 'open'} />}
          </>
        ) : (
          String(cell.value ?? '')
        )
      }
    </DataTable>
  );
}
