import { useState } from 'react';
import { Input } from '@wovenui/react/components/input';

export default function ClearableExample() {
  const [value, setValue] = useState('Clear me');

  return <Input value={value} clearable onInput={setValue} aria-label="Search" />;
}
