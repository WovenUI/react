import { Button } from '@wovenui/react/components/button';

export default function SubtleExample() {
  return (
    <>
      <Button variant="brand" subtle text="Approve" />
      <Button variant="danger" subtle icon="trash" text="Delete" />
    </>
  );
}
