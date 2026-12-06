import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Drawer } from '@wovenui/react/components/drawer';
import { Dropdown } from '@wovenui/react/components/dropdown';
import { Field } from '@wovenui/react/components/field';
import { Popover } from '@wovenui/react/components/popover';
import { Text } from '@wovenui/react/components/text';

const areaOptions = [
  { value: 'south-congress', label: 'South Congress', group: 'Austin' },
  { value: 'downtown', label: 'Downtown Austin', group: 'Austin' },
  { value: 'zilker', label: 'Zilker', group: 'Austin' },
  { value: 'bondi', label: 'Bondi Beach', group: 'Sydney' },
  { value: 'surry-hills', label: 'Surry Hills', group: 'Sydney' },
];

const sizes = ['sm', 'md', 'lg'];

export default function SizesExample() {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState('lg');
  const [area, setArea] = useState<string>();

  const show = (size: string) => {
    setSize(size);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  // Fires after the leave transition; the place to reset form state.
  const afterClosed = () => {
    setArea(undefined);
  };

  return (
    <>
      {sizes.map((size, index) => (
        <Button key={index} text={`Open ${size} drawer`} onClick={() => show(size)} />
      ))}
      <Drawer
        open={open}
        title="Unit filters"
        placement="end"
        size={size}
        onClose={close}
        onClosed={afterClosed}
        body={
          <>
            <Text text="Filter units by region, status, and rent range." />
            <Field label="Area" tooltip="Opens in a native popover inside the drawer, above it in the top layer.">
              <Dropdown
                options={areaOptions}
                value={area}
                onSelect={(value) => setArea(value as string)}
                align="start"
                placeholder="Any area"
                ariaLabel="Area"
              />
            </Field>
            <Popover
              title="Rent range"
              trigger={(toggle, isOpen) => (
                <Button text="Rent help" onClick={toggle} aria-expanded={isOpen ? 'true' : 'false'} />
              )}
              body={<Text size="sm" text="Escape closes this popover and leaves the drawer open." />}
            />
          </>
        }
        footer={<Button text="Close" onClick={close} />}
      />
    </>
  );
}
