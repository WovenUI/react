import { Popover } from '@wovenui/react/components/popover';
import { Button } from '@wovenui/react/components/button';
import { Text } from '@wovenui/react/components/text';

export default function UncontrolledExample() {
  return (
    <Popover
      title="Details"
      trigger={(toggle, isOpen) => <Button text="Open" onClick={toggle} aria-expanded={isOpen ? 'true' : 'false'} />}
      body={<Text size="sm" text="The popover keeps its own open state." />}
    />
  );
}
