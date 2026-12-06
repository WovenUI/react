import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { ConfirmModal } from '@wovenui/react/components/confirm-modal';

export default function BasicExample() {
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Button text="Default" onClick={show} />
      <ConfirmModal
        open={open}
        title="Publish listing?"
        message="Unit 1204 will become visible on all connected portals."
        confirmText="Publish"
        onClose={close}
        onConfirm={close}
      />
    </>
  );
}
