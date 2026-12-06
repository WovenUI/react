import { useState } from 'react';
import { Segmented } from '@wovenui/react/components/segmented';

const options = [
  { id: 'parking', label: 'Parking', icon: 'car' },
  { id: 'pool', label: 'Pool', icon: 'swimming-pool' },
  { id: 'gym', label: 'Gym', icon: 'barbell' },
  { id: 'security', label: 'Security', icon: 'shield-check' },
];

export default function MultipleExample() {
  const [value, setValue] = useState(['parking', 'pool']);

  return (
    <>
      <Segmented options={options} value={value} onChange={(value) => setValue(value as string[])} multiple />
      <span className="wu-text sm muted" data-test-woven-segmented-values="">
        Selected: {value}
      </span>
    </>
  );
}
