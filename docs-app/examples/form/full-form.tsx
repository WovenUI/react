import { useState, type FormEvent } from 'react';
import { Alert } from '@wovenui/react/components/alert';
import { Button } from '@wovenui/react/components/button';
import { Card } from '@wovenui/react/components/card';
import { Checkbox } from '@wovenui/react/components/checkbox';
import { Field } from '@wovenui/react/components/field';
import { FieldGroup } from '@wovenui/react/components/field-group';
import { FormActions } from '@wovenui/react/components/form-actions';
import { Input } from '@wovenui/react/components/input';
import { Radio } from '@wovenui/react/components/radio';
import { Select } from '@wovenui/react/components/select';
import { Textarea } from '@wovenui/react/components/textarea';
import { Toggle } from '@wovenui/react/components/toggle';

type Fields = typeof BLANK;
type Errors = Partial<Record<keyof Fields, string>>;

const BLANK = {
  city: '',
  location: '',
  propertyNumber: '',
  kind: '',
  price: '',
  bedrooms: '',
  bathrooms: '',
  description: '',
  status: '',
  featPool: false,
  featGym: false,
  featParking: false,
  publish: false,
};

const kinds = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'villa', label: 'Villa' },
  { value: 'office', label: 'Office' },
];

export default function FullFormExample() {
  const [fields, setFields] = useState({ ...BLANK });
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState(false);

  const setField = <K extends keyof Fields>(name: K, value: Fields[K] | undefined) => {
    setFields({ ...fields, [name]: value ?? BLANK[name] });
    if (errors[name]) {
      setErrors({ ...errors, [name]: undefined });
    }
    setSaved(false);
  };

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const f = fields;
    const found: Errors = {};
    if (!f.city.trim()) {
      found.city = 'Enter a city';
    }
    if (!f.location.trim()) {
      found.location = 'Enter a location';
    }
    if (!f.propertyNumber.trim()) {
      found.propertyNumber = 'Enter a property number';
    }
    if (!f.kind) {
      found.kind = 'Choose the property kind';
    }
    if (!f.status) {
      found.status = 'Choose a status';
    }
    if (f.price !== '' && !(Number(f.price) > 0)) {
      found.price = 'Enter a rent greater than 0';
    }
    const ok = Object.keys(found).length === 0;
    setErrors(found);
    setSaved(ok);
    if (!ok) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    }
  };

  const reset = () => {
    setFields({ ...BLANK });
    setErrors({});
    setSaved(false);
  };

  return (
    <>
      {saved && <Alert variant="success" title="Saved (demo only)" role="status" />}
      <Card title="New property">
        <form className="wu-form reserve-space" noValidate onSubmit={save}>
          <Field label="City" required status={errors.city ? 'error' : undefined} hint={errors.city}>
            <Input value={fields.city} onInput={(value) => setField('city', value)} />
          </Field>
          <Field label="Location" required status={errors.location ? 'error' : undefined} hint={errors.location}>
            <Input value={fields.location} onInput={(value) => setField('location', value)} />
          </Field>
          <Field
            label="Property number"
            required
            status={errors.propertyNumber ? 'error' : undefined}
            hint={errors.propertyNumber}
          >
            <Input value={fields.propertyNumber} onInput={(value) => setField('propertyNumber', value)} />
          </Field>
          <Field label="Property kind" required status={errors.kind ? 'error' : undefined} hint={errors.kind}>
            <Select
              options={kinds}
              placeholder="Choose the property kind"
              value={fields.kind}
              onChange={(value) => setField('kind', value)}
            />
          </Field>
          <Field
            label="Monthly rent"
            status={errors.price ? 'error' : undefined}
            hint={errors.price || 'In US dollars'}
          >
            <Input type="number" value={fields.price} onInput={(value) => setField('price', value)} />
          </Field>
          <div className="wu-field-row">
            <Field label="Bedrooms">
              <Input type="number" value={fields.bedrooms} onInput={(value) => setField('bedrooms', value)} />
            </Field>
            <Field label="Bathrooms">
              <Input type="number" value={fields.bathrooms} onInput={(value) => setField('bathrooms', value)} />
            </Field>
          </div>
          <Field label="Description">
            <Textarea value={fields.description} onInput={(value) => setField('description', value)} />
          </Field>
          <FieldGroup label="Status" required status={errors.status ? 'error' : undefined} hint={errors.status}>
            <div className="wu-check-group">
              <Radio
                name="form-status"
                value="available"
                label="Available"
                checked={fields.status === 'available'}
                onChange={(value) => setField('status', value)}
              />
              <Radio
                name="form-status"
                value="rented"
                label="Rented"
                checked={fields.status === 'rented'}
                onChange={(value) => setField('status', value)}
              />
              <Radio
                name="form-status"
                value="maintenance"
                label="Maintenance"
                checked={fields.status === 'maintenance'}
                onChange={(value) => setField('status', value)}
              />
            </div>
          </FieldGroup>
          <FieldGroup label="Features">
            <div className="wu-check-group">
              <Checkbox label="Pool" checked={fields.featPool} onChange={(value) => setField('featPool', value)} />
              <Checkbox label="Gym" checked={fields.featGym} onChange={(value) => setField('featGym', value)} />
              <Checkbox
                label="Parking"
                checked={fields.featParking}
                onChange={(value) => setField('featParking', value)}
              />
            </div>
          </FieldGroup>
          <Field label="Publish listing">
            <Toggle checked={fields.publish} onChange={(value) => setField('publish', value)} />
          </Field>
          <FormActions>
            <Button variant="brand" type="submit" text="Save" />
            <Button text="Reset" onClick={reset} />
          </FormActions>
        </form>
      </Card>
    </>
  );
}
