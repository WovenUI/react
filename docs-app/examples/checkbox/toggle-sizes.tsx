import { useState } from 'react';
import { Toggle } from '@wovenui/react/components/toggle';

export default function ToggleSizesExample() {
  const [on, setOn] = useState(true);

  return (
    <>
      <Toggle checked={on} size="sm" onChange={setOn}>
        Small
      </Toggle>
      <Toggle checked={on} onChange={setOn}>
        Default
      </Toggle>
      <Toggle checked={on} size="lg" onChange={setOn}>
        Large
      </Toggle>
    </>
  );
}
