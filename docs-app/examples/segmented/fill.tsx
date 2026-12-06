import { useState } from 'react';
import { Segmented } from '@wovenui/react/components/segmented';

const options = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year', disabled: true },
];

export default function FillExample() {
  const [value, setValue] = useState('week');

  return <Segmented options={options} value={value} onChange={(value) => setValue(value as string)} fill />;
}
