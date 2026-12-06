import { Checkbox } from '@wovenui/react/components/checkbox';

export default function GroupExample() {
  return (
    <div className="wu-check-group">
      <Checkbox label="Parking" />
      <Checkbox label="Pool" />
      <Checkbox label="Gym" />
    </div>
  );
}
