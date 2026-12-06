import { useState } from 'react';
import { Select } from '@wovenui/react/components/select';

const regions = [
  { value: 'south-congress', label: 'South Congress' },
  { value: 'downtown', label: 'Downtown Austin' },
  { value: 'mueller', label: 'Mueller' },
];

export default function SelectObjectsExample() {
  const [region, setRegion] = useState('south-congress');

  return (
    <>
      <Select value={region} options={regions} onChange={setRegion} aria-label="Neighborhood" />
      <span className="wu-text sm muted">Value: {region}</span>
    </>
  );
}
