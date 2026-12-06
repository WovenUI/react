import { useState } from 'react';
import { Input } from '@wovenui/react/components/input';

export default function ChangeExample() {
  const [changes, setChanges] = useState(0);
  const count = () => {
    setChanges((value) => value + 1);
  };

  return (
    <>
      <Input placeholder="Type, then blur or press Enter" onChange={count} aria-label="Unit reference" />
      <span className="wu-text sm muted">Changes: {changes}</span>
    </>
  );
}
