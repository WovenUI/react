import { useState } from 'react';
import { Checkbox } from '@wovenui/react/components/checkbox';

export default function ControlledExample() {
  const [checked, setChecked] = useState(true);

  return (
    <>
      <Checkbox checked={checked} label="Include archived units" onChange={setChecked} />
      <span className="wu-text sm muted">Checked: {String(checked)}</span>
    </>
  );
}
