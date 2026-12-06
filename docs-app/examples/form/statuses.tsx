import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';

export default function StatusesExample() {
  return (
    <div className="flex col gap-1">
      <Field label="Monthly rent" status="error" hint="Enter a rent greater than 0">
        <Input value="-100" />
      </Field>
      <Field label="Monthly rent" status="warning" hint="Above the area average; check the amount">
        <Input value="400000" />
      </Field>
      <Field label="Monthly rent" status="success" hint="Matches the signed lease">
        <Input value="85000" />
      </Field>
      <Field label="Monthly rent" hint="In US dollars">
        <Input value="85000" />
      </Field>
      <Field label="Monthly rent">
        <Input value="85000" />
      </Field>
    </div>
  );
}
