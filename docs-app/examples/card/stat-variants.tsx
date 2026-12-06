import { Stat } from '@wovenui/react/components/stat';

export default function StatVariantsExample() {
  return (
    <div className="flex wrap gap-8">
      <Stat label="Occupied units" value="184" delta="+4 this month" />
      <Stat variant="success" label="Occupied units" value="184" delta="+4 this month" />
      <Stat variant="danger" label="Occupied units" value="184" delta="+4 this month" />
    </div>
  );
}
