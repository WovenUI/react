import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Drawer } from '@wovenui/react/components/drawer';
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
      <Drawer
        open={open}
        title="Backdrop click ignored"
        placement="end"
        size="sm"
        closeOnBackdrop={false}
        onClose={close}
        body={<Text text="Click outside: nothing happens. Escape or the X still close it." />}
        footer={<Button text="Close" onClick={close} />}
      />
    </>
  );
}
