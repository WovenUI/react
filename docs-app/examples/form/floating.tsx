import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Field } from '@wovenui/react/components/field';
import { Input } from '@wovenui/react/components/input';
import { Select } from '@wovenui/react/components/select';
import { Textarea } from '@wovenui/react/components/textarea';

const FILLED = {
  small: 'Riverside Tower',
  medium: 'Riverside Tower',
  large: 'Riverside Tower',
  search: 'South Congress',
  notes: 'Corner unit, river view',
  kind: 'villa',
};

type Values = typeof BLANK;

const BLANK = {
  small: '',
  medium: '',
  large: '',
  search: '',
  notes: '',
  kind: '',
};

const kinds = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'villa', label: 'Villa' },
  { value: 'office', label: 'Office' },
];

export default function FloatingExample() {
  const [values, setValues] = useState({ ...BLANK });

  const set = (name: keyof Values, value: string | number | undefined) => {
    setValues({ ...values, [name]: String(value ?? '') });
  };

  const fill = () => {
    setValues({ ...FILLED });
  };

  const clear = () => {
    setValues({ ...BLANK });
  };

  return (
    <div className="wu-form">
      <div className="flex gap-4">
        <Button variant="brand" text="Fill" onClick={fill} />
        <Button text="Clear" onClick={clear} />
      </div>
      <Field placeholder="Property name, small" hint="Shown to tenants">
        <Input size="sm" value={values.small} onInput={(value) => set('small', value)} />
      </Field>
      <Field placeholder="Property name" hint="Shown to tenants">
        <Input value={values.medium} onInput={(value) => set('medium', value)} />
      </Field>
      <Field placeholder="Property name, large" hint="Shown to tenants">
        <Input size="lg" value={values.large} onInput={(value) => set('large', value)} />
      </Field>
      <Field placeholder="Search area">
        <Input prefixIcon="⌕" value={values.search} onInput={(value) => set('search', value)} />
      </Field>
      <Field placeholder="Notes">
        <Textarea value={values.notes} onInput={(value) => set('notes', value)} />
      </Field>
      <Field placeholder="Property kind">
        {(f) => (
          <Select
            options={kinds}
            placeholder={f.placeholder}
            value={values.kind}
            onChange={(value) => set('kind', value)}
          />
        )}
      </Field>
    </div>
  );
}
