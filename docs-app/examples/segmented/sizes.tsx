import { Segmented } from '@wovenui/react/components/segmented';

const options = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year', disabled: true },
];

export default function SizesExample() {
  return (
    <div className="flex col gap-4">
      <Segmented options={options} size="sm" />
      <Segmented options={options} />
      <Segmented options={options} size="lg" />
    </div>
  );
}
