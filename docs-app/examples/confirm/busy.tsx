import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { ConfirmModal } from '@wovenui/react/components/confirm-modal';

export default function BusyExample() {
  const [open, setOpen] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const show = () => {
    setOpen(true);
  };

  const close = () => {
    if (isConfirming) return;
    setOpen(false);
  };

  // Stands in for a request: the dialog stays busy until it settles.
  const confirm = () => {
    if (isConfirming) return;
    setIsConfirming(true);
    setTimeout(() => {
      setIsConfirming(false);
      setOpen(false);
    }, 1600);
  };

  return (
    <>
      <Button text="Async confirm" onClick={show} />
      <ConfirmModal
        open={open}
        title="Regenerate API key?"
        message="The current key stops working at once. Apps that use it will need the new key."
        confirmText="Regenerate"
        cancelText="Cancel"
        confirmVariant="danger"
        isConfirming={isConfirming}
        confirmingText="Regenerating..."
        onClose={close}
        onConfirm={confirm}
      />
    </>
  );
}
