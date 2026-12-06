import { Dropdown } from '@wovenui/react/components/dropdown';

const propertyTypeOptions = ['Villa', 'Apartment', 'Townhouse'];

export default function PlacementExample() {
  return (
    <>
      <Dropdown options={propertyTypeOptions} placeholder="Default" ariaLabel="Default placement" />
      <Dropdown options={propertyTypeOptions} placeholder="End edge" ariaLabel="End placement" placement="end" />
      <Dropdown options={propertyTypeOptions} placeholder="Opens upward" ariaLabel="Up placement" placement="up" />
    </>
  );
}
