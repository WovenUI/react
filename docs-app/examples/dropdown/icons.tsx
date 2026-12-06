import { Dropdown } from '@wovenui/react/components/dropdown';

const iconOptions = [
  { value: 'villa', label: 'Villa', icon: '🏡' },
  { value: 'apartment', label: 'Apartment', icon: '🏢' },
  { value: 'office', label: 'Office', icon: '🏬', disabled: true },
];

export default function IconsExample() {
  return <Dropdown options={iconOptions} placeholder="With icons" ariaLabel="Property type" />;
}
