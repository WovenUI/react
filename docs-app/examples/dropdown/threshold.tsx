import { Dropdown } from '@wovenui/react/components/dropdown';

const propertyTypeOptions = ['Villa', 'Apartment', 'Townhouse'];

export default function ThresholdExample() {
  return (
    <Dropdown
      options={propertyTypeOptions}
      placeholder="Search from 2 options"
      ariaLabel="Property type"
      searchThreshold={2}
      searchPlaceholder="Filter types"
    />
  );
}
