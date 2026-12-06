import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { ConfirmModal } from '@wovenui/react/components/confirm-modal';

export default function SubtitleExample() {
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Button text="Subject line" onClick={show} />
      <ConfirmModal
        open={open}
        title="Renew lease?"
        subtitle="Unit 1204, Riverside Tower"
        message="A new 12-month term starts on Jan 1, 2027."
        confirmText="Renew"
        onClose={close}
        onConfirm={close}
      />
    </>
  );
}
