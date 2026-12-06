import { Dropdown } from '@wovenui/react/components/dropdown';

const propertyTypeOptions = ['Villa', 'Apartment', 'Townhouse'];

export default function StringsExample() {
  return <Dropdown options={propertyTypeOptions} placeholder="No search (3 options)" ariaLabel="Property type" />;
}
