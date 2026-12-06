import { useState } from 'react';
import { Dropdown } from '@wovenui/react/components/dropdown';

const areaOptions = [
  { value: 'south-congress', label: 'South Congress', group: 'Austin' },
  { value: 'downtown', label: 'Downtown Austin', group: 'Austin' },
  { value: 'zilker', label: 'Zilker', group: 'Austin' },
  { value: 'mueller', label: 'Mueller', group: 'Austin' },
  { value: 'the-domain', label: 'The Domain', group: 'Austin' },
  { value: 'bondi', label: 'Bondi Beach', group: 'Sydney' },
  { value: 'surry-hills', label: 'Surry Hills', group: 'Sydney' },
  { value: 'the-rocks', label: 'The Rocks', group: 'Sydney' },
  { value: 'newtown', label: 'Newtown', group: 'Sydney' },
  { value: 'shoreditch', label: 'Shoreditch', group: 'London' },
];

export default function FilterableExample() {
  const [value, setValue] = useState<string>();

  const clear = () => {
    setValue(undefined);
  };

  return (
    <Dropdown
      filterable
      options={areaOptions}
      value={value}
      placeholder="Type to filter areas"
      onSelect={(value) => setValue(value as string)}
      onClear={clear}
    />
  );
}
