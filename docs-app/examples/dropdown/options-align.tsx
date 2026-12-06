import { Dropdown } from '@wovenui/react/components/dropdown';

const propertyTypeOptions = ['Villa', 'Apartment', 'Townhouse'];

export default function OptionsAlignExample() {
  return (
    <Dropdown
      options={propertyTypeOptions}
      placeholder="Centered options"
      ariaLabel="Property type"
      align="end"
      optionsAlign="center"
    />
  );
}
