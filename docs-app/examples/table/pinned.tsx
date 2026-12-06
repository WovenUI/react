import { Button } from '@wovenui/react/components/button';
import { DataTable } from '@wovenui/react/components/data-table';

const COLUMNS = [
  { name: 'Name', valuePath: 'displayName', width: 220, isFixed: 'left' },
  { name: 'Role', valuePath: 'role', width: 140, minWidth: 100 },
  { name: 'Email', valuePath: 'email', width: 260 },
  { name: 'Phone', valuePath: 'phone', width: 200 },
  { name: 'Company', valuePath: 'company.name', width: 220 },
  { name: 'Units', valuePath: 'units', width: 100, numeric: true },
  { name: 'Actions', valuePath: 'id', width: 110, isFixed: 'right', isSortable: false },
];

const ROWS = [
  {
    id: 'c-1',
    displayName: 'Carlos Rivera',
    role: 'owner',
    email: 'carlos@example.com',
    phone: '+1 512 555 0111',
    company: { name: 'Summit Properties' },
    units: 3,
    tags: ['owner', 'lead'],
  },
  {
    id: 'c-2',
    displayName: 'Aiko Tanaka',
    role: 'tenant',
    email: 'aiko@example.com',
    phone: '+65 6555 0222',
    company: { name: 'Crestline' },
    units: 1,
    tags: ['tenant'],
  },
  {
    id: 'c-3',
    displayName: 'Omar Haddad',
    role: 'lead',
    email: 'omar@example.com',
    phone: '+44 20 7946 0333',
    company: { name: 'Ironwood' },
    units: 0,
    tags: ['lead'],
  },
  {
    id: 'c-4',
    displayName: 'Sofia Rossi',
    role: 'owner',
    email: 'sofia@example.com',
    phone: '+61 2 5550 0444',
    company: { name: 'Bluegate Realty' },
    units: 5,
    tags: ['owner'],
  },
];

export default function PinnedExample() {
  return (
    <DataTable columns={COLUMNS} rows={ROWS} pinColumns>
      {(cell) => (cell.key === 'id' ? <Button size="xs" icon="pencil-simple" text="Edit" /> : String(cell.value ?? ''))}
    </DataTable>
  );
}
