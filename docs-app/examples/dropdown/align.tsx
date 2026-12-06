import { Dropdown } from '@wovenui/react/components/dropdown';

const propertyTypeOptions = ['Villa', 'Apartment', 'Townhouse'];

export default function AlignExample() {
  return (
    <>
      <Dropdown options={propertyTypeOptions} placeholder="Align start" ariaLabel="Align start" align="start" />
      <Dropdown options={propertyTypeOptions} placeholder="Align center" ariaLabel="Align center" align="center" />
      <Dropdown options={propertyTypeOptions} placeholder="Align end" ariaLabel="Align end" align="end" />
    </>
  );
}
