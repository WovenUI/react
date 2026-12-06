import { Field } from '@wovenui/react/components/field';
import { Dropdown } from '@wovenui/react/components/dropdown';

const statuses = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
];

export default function ComboboxExample() {
  return (
    <Field label="Status">
      <Dropdown align="start" options={statuses} placeholder="All" />
    </Field>
  );
}
