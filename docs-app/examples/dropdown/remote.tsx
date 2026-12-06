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

export default function RemoteExample() {
  const [value, setValue] = useState<string>();
  const [label, setLabel] = useState('');
  // Stands in for a network search: resolves a filtered slice after a short delay.
  const search = (term: string) => {
    const needle = term.toLowerCase();
    return new Promise<typeof areaOptions>((resolve) => {
      setTimeout(() => resolve(areaOptions.filter((area) => area.label.toLowerCase().includes(needle))), 400);
    });
  };

  const select = (value: unknown, option: unknown) => {
    setValue(value as string);
    setLabel((option as { label: string }).label);
  };

  const clear = () => {
    setValue(undefined);
    setLabel('');
  };

  return (
    <Dropdown
      filterable
      remote
      minChars={2}
      searchDebounce={250}
      promptText="Type two letters"
      emptyText="No areas match"
      value={value}
      selectedLabel={label}
      placeholder="Search areas (remote)"
      onSearch={search}
      onSelect={select}
      onClear={clear}
    />
  );
}
