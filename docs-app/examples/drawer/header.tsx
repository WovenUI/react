import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Drawer } from '@wovenui/react/components/drawer';
import { Tag } from '@wovenui/react/components/tag';
import { Text } from '@wovenui/react/components/text';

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
      <Drawer
        open={open}
        placement="end"
        size="sm"
        onClose={close}
        header={(titleId) => (
          <>
            <h2 id={titleId} className="wu-drawer-title">
              Custom header
            </h2>
            <Tag variant="info" text="3 filters" />
          </>
        )}
        body={<Text text="The heading above carries the id passed to header." />}
        footer={<Button text="Close" onClick={close} />}
      />
    </>
  );
}
