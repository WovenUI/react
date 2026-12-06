import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { ConfirmModal } from '@wovenui/react/components/confirm-modal';

export default function AlertExample() {
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Button text="Alert" onClick={show} />
      <ConfirmModal
        open={open}
        title="Export ready"
        message="The CSV has been sent to your email."
        confirmText="OK"
        showCancel={false}
        onClose={close}
        onConfirm={close}
      />
    </>
  );
}
