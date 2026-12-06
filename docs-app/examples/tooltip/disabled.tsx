import { Button } from '@wovenui/react/components/button';

export default function DisabledExample() {
  return (
    <span data-tooltip="Disabled button, wrapped so hover still registers" data-tooltip-position="bottom">
      <Button text="Disabled" disabled />
    </span>
  );
}
