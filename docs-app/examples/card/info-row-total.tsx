import { Card } from '@wovenui/react/components/card';
import { InfoRow } from '@wovenui/react/components/info-row';

export default function InfoRowTotalExample() {
  return (
    <Card title="Annual charges">
      <InfoRow label="Rent" value="$120,000" />
      <InfoRow label="Service fees" value="$9,600" />
      <InfoRow label="Total" value="$129,600" className="total" />
    </Card>
  );
}
