import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Modal } from '@wovenui/react/components/modal';
import { Text } from '@wovenui/react/components/text';

export default function NoEscExample() {
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Button text="Open, Escape locked" onClick={show} />
      <Modal
        open={open}
        title="Escape ignored"
        closeOnEsc={false}
        onClose={close}
        body={<Text text="Press Escape: nothing happens. The X, the backdrop and Done still close it." />}
        footer={<Button text="Done" onClick={close} />}
      />
    </>
  );
}
