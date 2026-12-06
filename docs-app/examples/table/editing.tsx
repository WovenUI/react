import { useState } from 'react';
import { DataTable, type DataTableColumn } from '@wovenui/react/components/data-table';

const OWNERS = [
  { id: 'o1', displayName: 'Ana Souza' },
  { id: 'o2', displayName: 'Daniel Okafor' },
  { id: 'o3', displayName: 'Mei Lin' },
  { id: 'o4', displayName: 'Priya Nair' },
];

const COMPANIES = ['Summit Properties', 'Crestline', 'Ironwood', 'Bluegate Realty'];

type Building = {
  id: string;
  displayName: string;
  units: number;
  companyName: string;
  owner: { displayName: string } | string;
};

// No backend here: the search resolves from a local list.
const searchOwners = async (term: string) => {
  const needle = String(term ?? '').toLowerCase();
  return OWNERS.filter((o) => o.displayName.toLowerCase().includes(needle));
};

const COLUMNS: DataTableColumn<Building>[] = [
  { name: 'Name', valuePath: 'displayName', width: 200, editable: 'text' },
  { name: 'Units', valuePath: 'units', width: 100, editable: 'number', numeric: true },
  { name: 'Company', valuePath: 'companyName', width: 200, editable: 'select', options: COMPANIES },
  {
    name: 'Owner',
    valuePath: 'owner',
    width: 220,
    editable: 'search',
    onSearch: searchOwners,
    labelKey: 'displayName',
  },
];

const ROWS: Building[] = [
  {
    id: 'e-1',
    displayName: 'Riverside Tower',
    units: 42,
    companyName: 'Summit Properties',
    owner: { displayName: 'Carlos Rivera' },
  },
  { id: 'e-2', displayName: 'City Views', units: 18, companyName: 'Crestline', owner: '' },
  {
    id: 'e-3',
    displayName: 'Maple Residence',
    units: 60,
    companyName: 'Ironwood',
    owner: { displayName: 'Sofia Rossi' },
  },
];

const label = (value: unknown) =>
  value && typeof value === 'object' ? (value as { displayName: string }).displayName : String(value ?? '');

export default function EditingExample() {
  const [rows, setRows] = useState(ROWS);
  const [lastEdit, setLastEdit] = useState('none yet');

  // value is a string, a number (or null), an option value, or the picked record.
  const saveCell = (row: Building, key: string, value: unknown) => {
    setRows(rows.map((item) => (item.id === row.id ? { ...item, [key]: value } : item)));
    setLastEdit(`${row.displayName}.${key} = ${value == null ? 'null' : label(value)}`);
  };

  return (
    <>
      <DataTable columns={COLUMNS} rows={rows} onCellEdit={saveCell}>
        {(cell) => label(cell.value)}
      </DataTable>
      <span className="wu-text sm muted">Last edit: {lastEdit}</span>
    </>
  );
}
