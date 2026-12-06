import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Modal } from '@wovenui/react/components/modal';

const sizes = ['sm', 'md', 'lg', 'full'];

const rows = ['brand', 'success', 'warning', 'danger', 'info'];

export default function SizesExample() {
  const [openSize, setOpenSize] = useState<string | null>(null);

  const close = () => {
    setOpenSize(null);
  };

  return (
    <>
      {sizes.map((size, index) => (
        <Button key={index} text={`Open ${size}`} onClick={() => setOpenSize(size)} />
      ))}
      <Modal
        open={openSize ? true : false}
        title={`Size: ${openSize}`}
        size={openSize ?? undefined}
        onClose={close}
        body={
          <>
            {rows.map((row, index) => (
              <p key={index}>Row for {row}, repeated so a small panel overflows and scrolls.</p>
            ))}
          </>
        }
        footer={<Button text="Close" onClick={close} />}
      />
    </>
  );
}
