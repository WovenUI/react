import { Card } from '@wovenui/react/components/card';
import { Button } from '@wovenui/react/components/button';

export default function SlotsExample() {
  return (
    <Card
      title="Occupancy"
      subtitle="This month"
      body={<p className="wu-text sm muted">Named-block body content.</p>}
      footer={<Button size="sm" text="View report" />}
    />
  );
}
