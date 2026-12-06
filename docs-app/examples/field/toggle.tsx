import { useState } from 'react';
import { Field } from '@wovenui/react/components/field';
import { Toggle } from '@wovenui/react/components/toggle';

export default function ToggleExample() {
  const [notify, setNotify] = useState(true);

  return (
    <Field label="Notify tenants" horizontal>
      <Toggle checked={notify} onChange={setNotify} />
    </Field>
  );
}
