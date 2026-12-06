import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';

export default function ErrorExample() {
  return (
    <Field label="Monthly rent" status="error" hint="Rent must be greater than 0">
      <Input value="-100" />
    </Field>
  );
}
