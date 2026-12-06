import { Popover } from '@wovenui/react/components/popover';
import { Button } from '@wovenui/react/components/button';
import { Text } from '@wovenui/react/components/text';

export default function NoTitleExample() {
  return (
    <Popover
      trigger={(toggle, isOpen) => (
        <Button text="No title" onClick={toggle} aria-expanded={isOpen ? 'true' : 'false'} />
      )}
      body={<Text size="sm" text="No title. Escape and outside click close it." />}
    />
  );
}
