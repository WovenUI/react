import { useState, Fragment } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Modal } from '@wovenui/react/components/modal';

const rows = ['brand', 'success', 'warning', 'danger', 'info'];

export default function ScrollableExample() {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      <Button text="Open scrollable" onClick={show} />
      <Modal
        open={open}
        title="Scrollable body"
        size="sm"
        onClose={close}
        body={
          <>
            {rows.map((row, index) => (
              <Fragment key={index}>
                <p>Row for {row}.</p>
                <p>Second row for {row}.</p>
                <p>Third row for {row}.</p>
              </Fragment>
            ))}
          </>
        }
        footer={<Button text="Close" onClick={close} />}
      />
    </>
  );
}
