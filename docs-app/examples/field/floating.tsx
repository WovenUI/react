import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';
import { Select } from '@wovenui/react/components/select';
import { Textarea } from '@wovenui/react/components/textarea';
import { Autocomplete } from '@wovenui/react/components/autocomplete';

const regions = [
  { value: 'south-congress', label: 'South Congress' },
  { value: 'downtown', label: 'Downtown Austin' },
  { value: 'mueller', label: 'Mueller' },
];

const buildings = [
  { id: '1', name: 'Riverside Tower' },
  { id: '2', name: 'Bay Square' },
];

export default function FloatingExample() {
  return (
    <>
      <Field placeholder="Property name" hint="Shown to tenants on the portal">
        <Input />
      </Field>
      <Field placeholder="Region">{(f) => <Select options={regions} placeholder={f.placeholder} />}</Field>
      <Field placeholder="Notes">
        <Textarea />
      </Field>
      <Field placeholder="Building" status="error" hint="Choose a building">
        {(f) => <Autocomplete options={buildings} placeholder={f.placeholder} />}
      </Field>
    </>
  );
}
