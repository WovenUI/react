import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Dropdown } from '@wovenui/react/components/dropdown';

const rowActions = [
  { value: 'edit', label: 'Edit', icon: '✎' },
  { value: 'duplicate', label: 'Duplicate', icon: '⧉' },
  { value: 'archive', label: 'Archive', icon: '⌸', disabled: true },
  { separator: true },
  { value: 'delete', label: 'Delete', icon: '✕', danger: true },
];

export default function TriggerExample() {
  const [result, setResult] = useState('none yet');

  return (
    <>
      <Dropdown
        options={rowActions}
        onSelect={(value) => setResult(value as string)}
        searchable={false}
        optionsAlign="center"
        trigger={(toggle, isOpen) => (
          <Button
            icon="dots-three"
            shape="square"
            onClick={toggle}
            aria-label="Row actions"
            aria-expanded={isOpen ? 'true' : 'false'}
          />
        )}
      />
      <span className="wu-text sm muted">Last action: {result}</span>
    </>
  );
}
