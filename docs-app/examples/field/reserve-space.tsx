import { useState } from 'react';
import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';

export default function ReserveSpaceExample() {
  const [checkNumber, setCheckNumber] = useState('');
  const [checkError, setCheckError] = useState<string>();
  const updateCheckNumber = (value: string) => {
    setCheckNumber(value);
    setCheckError(value && !/^[0-9]{6}$/.test(value) ? 'Enter the six digits printed on the check' : undefined);
  };

  return (
    <Field label="Check number" status={checkError ? 'error' : undefined} hint={checkError || 'Six digits'} required>
      <Input value={checkNumber} inputmode="numeric" onInput={updateCheckNumber} pattern="[0-9]*" />
    </Field>
  );
}
