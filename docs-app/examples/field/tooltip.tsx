import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';

export default function TooltipExample() {
  return (
    <Field
      label="Lease registration reference"
      tooltip="For example, a city or county lease record, or your local government lease registry number."
    >
      <Input placeholder="TR-2026-00001" />
    </Field>
  );
}
