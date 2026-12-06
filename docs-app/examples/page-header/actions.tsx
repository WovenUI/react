import { PageHeader } from '@wovenui/react/components/page-header';
import { Button } from '@wovenui/react/components/button';

export default function ActionsExample() {
  return (
    <PageHeader
      title="Riverside Tower"
      actions={
        <>
          <Button size="sm" text="Export" />
          <Button variant="brand" size="sm" text="Add unit" />
        </>
      }
    />
  );
}
