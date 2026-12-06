import { Card } from '@wovenui/react/components/card';
import { InfoRow } from '@wovenui/react/components/info-row';

export default function InfoRowExample() {
  return (
    <Card title="Lease summary">
      <InfoRow label="Tenant" value="Carlos Rivera" />
      <InfoRow label="Unit" value="Riverside Tower, 204" />
      <InfoRow label="Rent" value="$8,500/mo" />
    </Card>
  );
}
