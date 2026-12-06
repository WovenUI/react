import { useState } from 'react';
import { Popover } from '@wovenui/react/components/popover';
import { Button } from '@wovenui/react/components/button';
import { Text } from '@wovenui/react/components/text';

export default function ControlledExample() {
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Popover
        title="Quick actions"
        open={open}
        onToggle={setOpen}
        onClose={close}
        trigger={(toggle, isOpen) => (
          <Button text="Unit actions" onClick={toggle} aria-expanded={isOpen ? 'true' : 'false'} />
        )}
        body={<Text text="Edit, duplicate, or archive this unit." />}
        footer={<Button text="Close" size="sm" variant="ghost" onClick={close} />}
      />
      <span className="wu-text sm muted">Open: {String(open)}</span>
    </>
  );
}
