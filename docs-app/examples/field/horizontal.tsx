import { Field } from '@wovenui/react/components/field';
import { Select } from '@wovenui/react/components/select';

const regions = [
  { value: 'south-congress', label: 'South Congress' },
  { value: 'downtown', label: 'Downtown Austin' },
  { value: 'mueller', label: 'Mueller' },
];

export default function HorizontalExample() {
  return (
    <Field label="Region" horizontal>
      <Select options={regions} placeholder="Choose a region" />
    </Field>
  );
}
