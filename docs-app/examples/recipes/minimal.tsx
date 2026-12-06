import { ListPage } from '@wovenui/react/components/list-page';
import { DataTable } from '@wovenui/react/components/data-table';
import { CellText } from '@wovenui/react/components/cell-text';
import { CellPerson } from '@wovenui/react/components/cell-person';
import { CellNumber } from '@wovenui/react/components/cell-number';

const columns = [
  { name: 'Vendor', valuePath: 'name', width: 220, cell: CellText },
  { name: 'Contact', valuePath: 'contact', width: 200, cell: CellPerson },
  { name: 'Open orders', valuePath: 'openOrders', width: 140, numeric: true, cell: CellNumber },
];

const vendors = [
  { id: 'v1', name: 'Acme Plumbing', contact: 'Jane Doe', openOrders: 3 },
  { id: 'v2', name: 'Initech Electrical', contact: null, openOrders: 0 },
  { id: 'v3', name: 'Globex Cooling', contact: 'Omar Haddad', openOrders: 12 },
];

export default function MinimalExample() {
  return (
    <ListPage
      title="Vendors"
      body={(page) => (
        <DataTable
          columns={columns}
          rows={vendors}
          showOptions
          optionsTarget={page.optionsTarget}
          stacked
        />
      )}
    />
  );
}
