import { Button } from '@wovenui/react/components/button';

export default function VariantsExample() {
  return (
    <>
      <Button text="Default" />
      <Button variant="brand" text="Brand" />
      <Button variant="danger" text="Danger" />
      <Button variant="ghost" text="Ghost" />
      <Button variant="link" text="Link" />
    </>
  );
}
