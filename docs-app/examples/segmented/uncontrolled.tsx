import { Segmented } from '@wovenui/react/components/segmented';

const options = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year', disabled: true },
];

export default function UncontrolledExample() {
  return <Segmented options={options} />;
}
