import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';
import { Select } from '@wovenui/react/components/select';

const kinds = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'villa', label: 'Villa' },
  { value: 'office', label: 'Office' },
];

export default function HorizontalExample() {
  return (
    <div className="flex col gap-1">
      <Field label="City" horizontal>
        <Input value="Austin" />
      </Field>
      <Field label="Property kind" horizontal>
        <Select options={kinds} placeholder="Choose the property kind" />
      </Field>
      <Field label="Monthly rent" horizontal status="error" hint="Enter a rent greater than 0">
        <Input type="number" value="0" />
      </Field>
    </div>
  );
}
