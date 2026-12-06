import { Button } from '@wovenui/react/components/button';

export default function ActiveExample() {
  return (
    <>
      <Button active text="Active" />
      <Button active={false} text="Inactive" />
    </>
  );
}
