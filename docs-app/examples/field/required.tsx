import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';

export default function RequiredExample() {
  return (
    <Field label="Property name" required>
      <Input placeholder="Riverside Tower" />
    </Field>
  );
}
