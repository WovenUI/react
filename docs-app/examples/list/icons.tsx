import { List } from '@wovenui/react/components/list';

const amenities = [
  { label: 'Parking bay', icon: '✓' },
  { label: 'Pool access', icon: '✓' },
  { label: 'Gym', icon: '✓' },
];

export default function IconsExample() {
  return <List items={amenities} />;
}
