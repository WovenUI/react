import { Card } from '@wovenui/react/components/card';
import { Stat } from '@wovenui/react/components/stat';

export default function StatInCardExample() {
  return (
    <Card>
      <Stat variant="success" label="Occupancy rate" value="94%" delta="+2.1% this month" />
    </Card>
  );
}
