import { useState } from 'react';
import { Toggle } from '@wovenui/react/components/toggle';

export default function ToggleLabelExample() {
  const [on, setOn] = useState(true);

  return (
    <Toggle checked={on} onChange={setOn}>
      Auto-assign leads
    </Toggle>
  );
}
