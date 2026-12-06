import { useState } from 'react';
import { ListPage } from '@wovenui/react/components/list-page';
import { DataTable } from '@wovenui/react/components/data-table';
import { Button } from '@wovenui/react/components/button';
import { Tabs } from '@wovenui/react/components/tabs';
import { Segmented } from '@wovenui/react/components/segmented';
import { Input } from '@wovenui/react/components/input';
import { Dropdown } from '@wovenui/react/components/dropdown';
import { EmptyState } from '@wovenui/react/components/empty-state';
import { columns } from './columns';

const LEASES = [
  {
    id: '1',
    reference: 'L-1001',
    tenant: 'Jane Doe',
    unit: 'Unit 101',
    typeLabel: 'Residential',
    status: 'ACTIVE',
    rent: 8500000,
    currency: 'USD',
    area: 1250,
    startDate: '2026-01-15',
  },
  {
    id: '2',
    reference: 'L-1002',
    tenant: 'Omar Haddad',
    unit: 'Unit 102',
    typeLabel: 'Residential',
    status: 'DRAFT',
    rent: 7200000,
    currency: 'USD',
    area: 980,
    startDate: '2026-02-01',
  },
  {
    id: '3',
    reference: 'L-1003',
    tenant: 'Acme LLC',
    unit: 'Shop 3',
    typeLabel: 'Commercial',
    status: 'ACTIVE',
    rent: 24000000,
    currency: 'USD',
    area: 2400,
    startDate: '2025-11-01',
  },
  {
    id: '4',
    reference: 'L-1004',
    tenant: null,
    unit: 'Unit 204',
    typeLabel: 'Residential',
    status: 'EXPIRED',
    rent: 6400000,
    currency: 'USD',
    area: 860,
    startDate: '2025-03-10',
  },
  {
    id: '5',
    reference: 'L-1005',
    tenant: 'Mei Chen',
    unit: '',
    typeLabel: 'Residential',
    status: 'RENEWED',
    rent: 9100000,
    currency: 'USD',
    area: 1310,
    startDate: '2026-04-01',
  },
  {
    id: '6',
    reference: 'L-1006',
    tenant: 'Lucas Silva',
    unit: 'Office 7',
    typeLabel: 'Commercial',
    status: 'TERMINATED',
    rent: 15500000,
    currency: 'SAR',
    area: null,
    startDate: '2025-06-20',
  },
  {
    id: '7',
    reference: 'L-1007',
    tenant: 'Priya Nair',
    unit: 'Unit 305',
    typeLabel: null,
    status: 'ACTIVE',
    rent: null,
    currency: 'USD',
    area: 1100,
    startDate: null,
  },
  {
    id: '8',
    reference: 'L-1008',
    tenant: 'Daniel Kim',
    unit: 'Unit 306',
    typeLabel: 'Residential',
    status: null,
    rent: 8800000,
    currency: 'USD',
    area: 1180,
    startDate: '2026-07-01',
  },
  {
    id: '9',
    reference: 'L-1009',
    tenant: 'Globex Holdings',
    unit: 'Shop 9',
    typeLabel: 'Commercial',
    status: 'ACTIVE',
    rent: 31000000,
    currency: 'USD',
    area: 3050,
    startDate: '2026-09-15',
  },
  {
    id: '10',
    reference: 'L-1010',
    tenant: 'Sofia Rossi',
    unit: 'Unit 410',
    typeLabel: 'Residential',
    status: 'DRAFT',
    rent: 7600000,
    currency: 'USD',
    area: 1020,
    startDate: '2026-11-01',
  },
];

const ROW_STATES = [
  { id: 'unfiltered', label: 'Unfiltered' },
  { id: 'filtered', label: 'Filtered' },
  { id: 'filtered-equal', label: 'Filtered, equal' },
  { id: 'empty', label: 'Empty' },
];

const TABS = [
  { id: 'all', label: 'All', count: 10 },
  { id: 'mine', label: 'Mine', count: 4 },
  { id: 'archived', label: 'Archived', count: 0 },
];

const STATUS_OPTIONS = [
  { id: 'all', label: 'All', count: 10 },
  { id: 'active', label: 'Active', count: 4 },
  { id: 'draft', label: 'Draft', count: 2 },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'rent', label: 'Highest rent' },
];

const ROW_ACTIONS = [
  { key: 'view', label: 'View', icon: 'file-text', onSelect: () => {} },
  { key: 'history', label: 'History', icon: 'clock-counter-clockwise', onSelect: () => {} },
  { key: 'delete', label: 'Delete', icon: 'trash', variant: 'danger', onSelect: () => {} },
];

const runRowAction = (_value: unknown, option: unknown) => (option as { onSelect?: () => void }).onSelect?.();

export default function ListPageExample() {
  const [rowState, setRowState] = useState('unfiltered');
  const [activeTab, setActiveTab] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  const rows = rowState === 'empty' ? [] : rowState === 'filtered' ? LEASES.slice(0, 4) : LEASES;

  return (
    <>
      <div className="flex x-center gap-2 wrap" role="group" aria-label="Row state">
        {ROW_STATES.map((state) => (
          <Button
            key={state.id}
            size="xs"
            variant={rowState === state.id ? 'brand' : undefined}
            text={state.label}
            onClick={() => setRowState(state.id)}
            aria-pressed={rowState === state.id}
          />
        ))}
      </div>

      <ListPage
        title="Leases"
        subtitle="Every lease in the active region."
        isEmpty={!rows.length}
        action={<Button variant="brand" icon="plus" text="New lease" />}
        switcher={<Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />}
        toolbar={
          <>
            <Segmented
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(value) => setStatusFilter(value as string)}
              fit
            />
            <div className="w-64">
              <Input
                value={search}
                onInput={setSearch}
                type="search"
                autocomplete="off"
                placeholder="Search reference, tenant..."
                aria-label="Search leases"
              />
            </div>
            <Button variant="subtle" text="Filters" />
          </>
        }
        toolbarEnd={
          <Dropdown align="end" options={SORT_OPTIONS} value={sort} onSelect={(value) => setSort(value as string)} />
        }
        body={(page) => (
          <DataTable
            columns={columns}
            rows={rows}
            pinColumns
            sortable
            showOptions
            optionsTarget={page.optionsTarget}
            stacked
          >
            {(cell) =>
              cell.key === 'id' && (
                <div className="wu-table-actions">
                  <Dropdown
                    options={ROW_ACTIONS}
                    onSelect={runRowAction}
                    searchable={false}
                    align="end"
                    trigger={(toggle, isOpen) => (
                      <Button
                        icon="dots-three"
                        shape="square"
                        onClick={toggle}
                        aria-label={`Actions for lease ${cell.row.reference}`}
                        aria-expanded={isOpen}
                      />
                    )}
                  />
                </div>
              )
            }
          </DataTable>
        )}
        empty={<EmptyState description="No leases yet." />}
        footer={({ Pager }) => <Pager page={1} limit={50} total={rows.length} />}
      />
    </>
  );
}
