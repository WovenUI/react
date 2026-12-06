import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';

export default function LabelExample() {
  return (
    <Field label="Property name">
      <Input placeholder="Riverside Tower" />
    </Field>
  );
}
