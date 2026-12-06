import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Modal } from '@wovenui/react/components/modal';
import { Text } from '@wovenui/react/components/text';

export default function NoBackdropExample() {
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Button text="Open, backdrop locked" onClick={show} />
      <Modal open={open} title="Backdrop click ignored" closeOnBackdrop={false} onClose={close}>
        <Text text="Click outside: nothing happens. Escape or the X still close it." />
      </Modal>
    </>
  );
}
