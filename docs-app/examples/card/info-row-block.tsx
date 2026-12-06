import { Card } from '@wovenui/react/components/card';
import { InfoRow } from '@wovenui/react/components/info-row';
import { Badge } from '@wovenui/react/components/badge';

export default function InfoRowBlockExample() {
  return (
    <Card title="Lease">
      <InfoRow label="Lease ends">
        <Badge variant="warning" text="42 days left" />
      </InfoRow>
    </Card>
  );
}
