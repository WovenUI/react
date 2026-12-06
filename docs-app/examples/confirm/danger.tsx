import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { ConfirmModal } from '@wovenui/react/components/confirm-modal';

export default function DangerExample() {
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Button text="Danger" onClick={show} />
      <ConfirmModal
        open={open}
        title="Delete vendor?"
        message="Delete Summit Maintenance Co.? This cannot be undone."
        confirmText="Delete"
        cancelText="Keep vendor"
        confirmVariant="danger"
        onClose={close}
        onConfirm={close}
      />
    </>
  );
}
