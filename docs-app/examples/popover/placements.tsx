import { Popover } from '@wovenui/react/components/popover';
import { Button } from '@wovenui/react/components/button';
import { Text } from '@wovenui/react/components/text';

export default function PlacementsExample() {
  return (
    <>
      <Popover
        title="Placement"
        placement="top"
        trigger={(toggle, isOpen) => <Button text="top" onClick={toggle} aria-expanded={isOpen ? 'true' : 'false'} />}
        body={<Text size="sm" text="Above the trigger." />}
      />
      <Popover
        title="Placement"
        placement="bottom"
        trigger={(toggle, isOpen) => (
          <Button text="bottom" onClick={toggle} aria-expanded={isOpen ? 'true' : 'false'} />
        )}
        body={<Text size="sm" text="Below the trigger." />}
      />
      <Popover
        title="Placement"
        placement="start"
        trigger={(toggle, isOpen) => <Button text="start" onClick={toggle} aria-expanded={isOpen ? 'true' : 'false'} />}
        body={<Text size="sm" text="On the inline-start side." />}
      />
      <Popover
        title="Placement"
        placement="end"
        trigger={(toggle, isOpen) => <Button text="end" onClick={toggle} aria-expanded={isOpen ? 'true' : 'false'} />}
        body={<Text size="sm" text="On the inline-end side." />}
      />
      <Popover
        placement="bottom"
        align="end"
        trigger={(toggle, isOpen) => (
          <Button
            icon="dots-three"
            shape="square"
            onClick={toggle}
            aria-label="More"
            aria-expanded={isOpen ? 'true' : 'false'}
          />
        )}
        body={<Text size="sm" text="Hangs from the trigger's end edge." />}
      />
    </>
  );
}
