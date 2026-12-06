import { useState } from 'react';
import { Input } from '@wovenui/react/components/input';

export default function ControlledExample() {
  const [value, setValue] = useState('Riverside Tower');

  return (
    <>
      <Input value={value} placeholder="Property name" onInput={setValue} aria-label="Property name" />
      <span className="wu-text sm muted">Value: {value}</span>
    </>
  );
}
