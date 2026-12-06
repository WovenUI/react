import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Modal } from '@wovenui/react/components/modal';
import { Text } from '@wovenui/react/components/text';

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
      <Button text="Open modal" onClick={show} />
      <Modal
        open={open}
        title="Cancel lease?"
        subtitle="Unit 1204, Riverside Tower"
        size="md"
        onClose={close}
        body={
          <Text text="This will end the lease for Carlos Rivera effective today. Post-dated checks on file will need to be voided manually." />
        }
        footer={
          <>
            <Button text="Keep lease" onClick={close} />
            <Button text="Cancel lease" variant="danger" onClick={close} />
          </>
        }
      />
    </>
  );
}
