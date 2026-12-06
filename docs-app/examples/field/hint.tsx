import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';

export default function HintExample() {
  return (
    <Field label="Property name" hint="Shown to tenants on the portal">
      <Input placeholder="Riverside Tower" />
    </Field>
  );
}
