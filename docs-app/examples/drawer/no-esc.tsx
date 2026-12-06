import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Drawer } from '@wovenui/react/components/drawer';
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
      <Drawer
        open={open}
        title="Escape ignored"
        placement="end"
        size="sm"
        closeOnEsc={false}
        onClose={close}
        body={<Text text="Press Escape: nothing happens. The X and the backdrop still close it." />}
        footer={<Button text="Close" onClick={close} />}
      />
    </>
  );
}
