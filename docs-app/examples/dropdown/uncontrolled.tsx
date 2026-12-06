import { useState } from 'react';
import { Dropdown } from '@wovenui/react/components/dropdown';

const propertyTypeOptions = ['Villa', 'Apartment', 'Townhouse'];

export default function UncontrolledExample() {
  const [picked, setPicked] = useState('none yet');

  return (
    <>
      <Dropdown
        options={propertyTypeOptions}
        placeholder="Pick a type"
        ariaLabel="Property type"
        onSelect={(value) => setPicked(value as string)}
      />
      <span className="wu-text sm muted">Picked: {picked}</span>
    </>
  );
}
