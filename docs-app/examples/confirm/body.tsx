import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { ConfirmModal } from '@wovenui/react/components/confirm-modal';
import { Field } from '@wovenui/react/components/field';
import { Textarea } from '@wovenui/react/components/textarea';

export default function BodyExample() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const show = () => {
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Button text="With body" onClick={show} />
      <ConfirmModal
        open={open}
        title="Delete contact?"
        message="This cannot be undone."
        confirmText="Delete"
        confirmVariant="danger"
        onClose={close}
        onConfirm={close}
      >
        <Field label="Reason" required>
          <Textarea rows={2} value={reason} onInput={setReason} />
        </Field>
      </ConfirmModal>
    </>
  );
}
