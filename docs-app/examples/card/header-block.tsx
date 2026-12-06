import { Card } from '@wovenui/react/components/card';
import { Tag } from '@wovenui/react/components/tag';

export default function HeaderBlockExample() {
  return (
    <Card
      header={
        <>
          <h3 className="wu-card-title">Custom header</h3>
          <Tag variant="success" text="Active" />
        </>
      }
      body={<>Body content.</>}
    />
  );
}
