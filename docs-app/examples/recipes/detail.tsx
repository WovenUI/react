import { DetailPage } from '@wovenui/react/components/detail-page';
import { Tag } from '@wovenui/react/components/tag';
import { Button } from '@wovenui/react/components/button';
import { Card } from '@wovenui/react/components/card';
import { Text } from '@wovenui/react/components/text';

const crumbs = [{ label: 'Page recipes', href: '/react/docs/recipes/' }];

export default function DetailExample() {
  return (
    <DetailPage
      crumbs={crumbs}
      title="Unit 101, Harbor Tower"
      subtitle="Lease L-1001"
      meta={
        <>
          <Tag variant="success" text="Active" />
          <Tag variant="info" text="Residential" />
        </>
      }
      actions={
        <>
          <Button variant="subtle" icon="pencil-simple" text="Edit" />
          <Button variant="brand" text="Renew" />
        </>
      }
      body={
        <div className="grid cols-1 cols-2@md gap-4">
          <Card title="Summary">
            <Text size="sm" text="Tenant Jane Doe, Unit 101, twelve months from January 15, 2026." />
          </Card>
          <Card title="Payments">
            <Text size="sm" text="Four checks, the next due on January 15, 2027." />
          </Card>
        </div>
      }
    />
  );
}
