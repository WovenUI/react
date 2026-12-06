import { useState } from 'react';
import { Segmented } from '@wovenui/react/components/segmented';

export default function ValueKeyedExample() {
  const [value, setValue] = useState('week');
  const options = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ];

  return <Segmented options={options} value={value} onChange={(value) => setValue(value as string)} />;
}
