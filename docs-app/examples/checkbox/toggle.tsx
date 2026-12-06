import { useState } from 'react';
import { Toggle } from '@wovenui/react/components/toggle';

export default function ToggleExample() {
  const [on, setOn] = useState(true);

  return (
    <>
      <Toggle checked={on} onChange={setOn} aria-label="Email alerts" />
      <span className="wu-text sm muted">On: {String(on)}</span>
    </>
  );
}
