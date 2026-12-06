import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';

export default function FieldExample() {
  return (
    <Field label="Deposit" tooltip="Held until the lease ends.">
      <Input placeholder="5%" />
    </Field>
  );
}
