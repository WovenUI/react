import { useState } from 'react';
import { Segmented } from '@wovenui/react/components/segmented';

const options = [
  { id: 'all', label: 'All' },
  { id: 'occupied', label: 'Occupied' },
  { id: 'notice', label: 'Under notice' },
];

export default function FitExample() {
  const [value, setValue] = useState('all');

  return <Segmented options={options} value={value} onChange={(value) => setValue(value as string)} fit />;
}
