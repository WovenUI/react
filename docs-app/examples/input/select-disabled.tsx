import { Select } from '@wovenui/react/components/select';

const types = ['Villa', 'Apartment', 'Townhouse'];

export default function SelectDisabledExample() {
  return <Select disabled options={types} placeholder="Disabled" aria-label="Property type" />;
}
