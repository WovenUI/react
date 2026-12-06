// src/components/save-row.tsx
import { Button } from '@wovenui/react/components/button';
import { Tag } from '@wovenui/react/components/tag';

export default function SaveRow() {
  return (
    <>
      <Button variant="brand" size="sm" text="Save" />
      <Tag variant="success" text="Active" />
    </>
  );
}
