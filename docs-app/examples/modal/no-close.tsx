import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Modal } from '@wovenui/react/components/modal';
import { Text } from '@wovenui/react/components/text';

export default function NoCloseExample() {
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Button text="Open without close button" onClick={show} />
      <Modal
        open={open}
        title="No close button"
        showClose={false}
        onClose={close}
        body={<Text text="Use the footer button, the backdrop or Escape." />}
        footer={<Button text="Done" onClick={close} />}
      />
    </>
  );
}
