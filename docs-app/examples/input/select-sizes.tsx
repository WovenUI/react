import { Select } from '@wovenui/react/components/select';

const types = ['Villa', 'Apartment', 'Townhouse'];

export default function SelectSizesExample() {
  return (
    <>
      <Select size="sm" options={types} placeholder="Small" aria-label="Property type, small" />
      <Select options={types} placeholder="Default" aria-label="Property type, default" />
      <Select size="lg" options={types} placeholder="Large" aria-label="Property type, large" />
    </>
  );
}
