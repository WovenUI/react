import { useState } from 'react';
import { Field } from '@wovenui/react/components/field';
import { Dropdown } from '@wovenui/react/components/dropdown';
import { Input } from '@wovenui/react/components/input';
import { Button } from '@wovenui/react/components/button';

const statuses = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
];

export default function FilterRowExample() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const clear = () => {
    setStatus('');
    setSearch('');
  };

  return (
    <div className="wu-filter-row">
      <Field label="Status">
        <Dropdown
          align="start"
          value={status}
          onSelect={(value) => setStatus(value as string)}
          options={statuses}
          placeholder="All"
        />
      </Field>
      <Field label="Search">
        <Input value={search} onInput={setSearch} placeholder="Name or ID" />
      </Field>
      <div className="wu-field">
        <label className="wu-field-label visually-hidden">Actions</label>
        <Button text="Clear" onClick={clear} />
      </div>
    </div>
  );
}
