import { Button } from '@wovenui/react/components/button';

export default function PositionsExample() {
  return (
    <>
      <Button text="top" data-tooltip="top placement" data-tooltip-position="top" />
      <Button text="bottom" data-tooltip="bottom placement" data-tooltip-position="bottom" />
      <Button text="start" data-tooltip="start placement" data-tooltip-position="start" />
      <Button text="end" data-tooltip="end placement" data-tooltip-position="end" />
      <Button text="bottom-start" data-tooltip="bottom-start placement" data-tooltip-position="bottom-start" />
    </>
  );
}
