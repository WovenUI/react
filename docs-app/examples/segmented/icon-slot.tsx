import { useState } from 'react';
import { Segmented } from '@wovenui/react/components/segmented';

const options = [
  { id: 'board', label: 'Board', icon: 'squares-four' },
  { id: 'list', label: 'List', icon: 'list' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar-blank' },
  { id: 'map', label: 'Map', icon: 'map-trifold' },
];

export default function IconSlotExample() {
  const [value, setValue] = useState('board');

  return (
    <Segmented
      options={options}
      value={value}
      onChange={(value) => setValue(value as string)}
      icon={(option) => (
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" data-icon={option.icon}>
          <rect x="1" y="1" width="10" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      )}
    />
  );
}
