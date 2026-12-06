import { Popover } from '@wovenui/react/components/popover';
import { Button } from '@wovenui/react/components/button';
import { Text } from '@wovenui/react/components/text';

export default function FooterExample() {
  return (
    <Popover
      title="Confirm"
      trigger={(toggle, isOpen) => (
        <Button text="With footer" onClick={toggle} aria-expanded={isOpen ? 'true' : 'false'} />
      )}
      body={<Text size="sm" text="Archive this unit?" />}
      footer={<Button text="Archive" size="sm" variant="danger" />}
    />
  );
}
