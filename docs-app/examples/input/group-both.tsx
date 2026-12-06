import { useState } from 'react';
import { InputGroup } from '@wovenui/react/components/input-group';
import { Input } from '@wovenui/react/components/input';

export default function GroupBothExample() {
  const [amount, setAmount] = useState('8500');

  return (
    <InputGroup prepend="$" append=".00">
      <Input value={amount} onInput={setAmount} aria-label="Amount" />
    </InputGroup>
  );
}
