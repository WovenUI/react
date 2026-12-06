import { Dropdown } from '@wovenui/react/components/dropdown';

const propertyTypeOptions = ['Villa', 'Apartment', 'Townhouse'];

export default function DisabledExample() {
  return <Dropdown options={propertyTypeOptions} placeholder="Disabled" ariaLabel="Property type" disabled />;
}
