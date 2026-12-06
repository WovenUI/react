import { useState } from 'react';
import { Segmented } from '@wovenui/react/components/segmented';

const options = [
  { id: 'board', label: 'Board', icon: 'squares-four' },
  { id: 'list', label: 'List', icon: 'list' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar-blank' },
  { id: 'map', label: 'Map', icon: 'map-trifold' },
];

export default function IconOnlyExample() {
  const [value, setValue] = useState('board');

  return <Segmented options={options} value={value} onChange={(value) => setValue(value as string)} iconOnly />;
}
