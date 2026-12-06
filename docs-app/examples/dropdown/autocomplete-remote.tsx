import { useState } from 'react';
import { Autocomplete } from '@wovenui/react/components/autocomplete';

type Tenant = { id: string; name: string };

const tenants: Tenant[] = [
  { id: 't1', name: 'Carlos Rivera' },
  { id: 't2', name: 'Mei Chen' },
  { id: 't3', name: 'Kwame Mensah' },
  { id: 't4', name: 'Lena Fischer' },
];

export default function AutocompleteRemoteExample() {
  const [tenantId, setTenantId] = useState<string>();
  const [tenantName, setTenantName] = useState('');
  const [created, setCreated] = useState<Tenant[]>([]);
  // Stands in for a network search over tenant records.
  const search = (term: string) => {
    const needle = term.toLowerCase();
    const all = [...tenants, ...created];
    return new Promise<Tenant[]>((resolve) => {
      setTimeout(() => resolve(all.filter((tenant) => tenant.name.toLowerCase().includes(needle))), 400);
    });
  };

  const create = (term: string) => {
    const record: Tenant = { id: `new-${created.length + 1}`, name: term };
    setCreated([...created, record]);
    return record;
  };

  const pick = (record: unknown) => {
    const tenant = record as Tenant;
    setTenantId(tenant.id);
    setTenantName(tenant.name);
  };

  const clear = () => {
    setTenantId(undefined);
    setTenantName('');
  };

  return (
    <>
      <Autocomplete
        value={tenantId}
        selectedName={tenantName}
        placeholder="Search tenants"
        onSearch={search}
        onCreate={create}
        onSelect={pick}
        onClear={clear}
      />
      <span className="wu-text sm muted">Selected: {tenantName ? tenantName : 'none'}</span>
    </>
  );
}
