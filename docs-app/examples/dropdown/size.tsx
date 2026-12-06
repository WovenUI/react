import { Dropdown } from '@wovenui/react/components/dropdown';

const propertyTypeOptions = ['Villa', 'Apartment', 'Townhouse'];

export default function SizeExample() {
  return <Dropdown options={propertyTypeOptions} placeholder="Small" ariaLabel="Property type" size="sm" />;
}
