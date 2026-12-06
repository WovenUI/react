import { Select } from '@wovenui/react/components/select';

const types = ['Villa', 'Apartment', 'Townhouse'];

export default function SelectStringsExample() {
  return <Select options={types} placeholder="Choose a property type" aria-label="Property type" />;
}
