import { Button } from '@wovenui/react/components/button';

export default function ThemeExample() {
  return (
    <>
      <Button text="Light" data-tooltip="Light tooltip on any page" data-tooltip-theme="light" />
      <Button text="Dark" data-tooltip="Dark tooltip on any page" data-tooltip-theme="dark" />
    </>
  );
}
