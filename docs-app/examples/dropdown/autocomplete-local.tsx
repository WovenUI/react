import { useState } from 'react';
import { Autocomplete } from '@wovenui/react/components/autocomplete';

const buildings = [
  { id: '1', name: 'Riverside Tower' },
  { id: '2', name: 'Bay Square' },
  { id: '3', name: 'Sky Gardens' },
  { id: '4', name: 'Park Heights' },
];

export default function AutocompleteLocalExample() {
  const [buildingId, setBuildingId] = useState<string>();
  const [buildingName, setBuildingName] = useState('');
  const pick = (record: unknown) => {
    const building = record as (typeof buildings)[number];
    setBuildingId(building.id);
    setBuildingName(building.name);
  };

  const clear = () => {
    setBuildingId(undefined);
    setBuildingName('');
  };

  return (
    <Autocomplete
      options={buildings}
      value={buildingId}
      selectedName={buildingName}
      placeholder="Search buildings"
      onSelect={pick}
      onClear={clear}
    />
  );
}
