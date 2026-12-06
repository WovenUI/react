import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Modal } from '@wovenui/react/components/modal';
import { Text } from '@wovenui/react/components/text';
import { Tag } from '@wovenui/react/components/tag';

export default function HeaderExample() {
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Button text="Open custom header" onClick={show} />
      <Modal
        open={open}
        onClose={close}
        header={(titleId) => (
          <>
            <h2 id={titleId} className="wu-modal-title">
              Custom header
            </h2>
            <Tag variant="warning" text="Draft" />
          </>
        )}
        body={<Text text="The heading above carries the id passed to header." />}
        footer={<Button text="Close" onClick={close} />}
      />
    </>
  );
}
