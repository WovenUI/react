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

export default function SearchableOffExample() {
  return <Dropdown options={areaOptions} placeholder="Search suppressed" ariaLabel="Area" searchable={false} />;
}
