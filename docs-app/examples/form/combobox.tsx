import { useState } from 'react';
import { Autocomplete } from '@wovenui/react/components/autocomplete';
import { Button } from '@wovenui/react/components/button';
import { Dropdown } from '@wovenui/react/components/dropdown';
import { Field } from '@wovenui/react/components/field';

const kinds = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'villa', label: 'Villa' },
  { value: 'office', label: 'Office' },
];

const buildings = [
  { id: '1', name: 'Riverside Tower' },
  { id: '2', name: 'Bay Square' },
  { id: '3', name: 'Elm Residence' },
];

export default function ComboboxExample() {
  const [showError, setShowError] = useState(false);

  const toggleError = () => {
    setShowError(!showError);
  };

  return (
    <div className="wu-form">
      <div className="flex gap-4">
        <Button text="Show or hide errors" onClick={toggleError} />
      </div>
      <Field
        label="Property kind"
        status={showError ? 'error' : undefined}
        hint={showError ? 'Choose the property kind' : 'Pick one'}
      >
        <Dropdown options={kinds} placeholder="Choose the property kind" />
      </Field>
      <Field
        label="Building"
        status={showError ? 'error' : undefined}
        hint={showError ? 'Choose a building' : 'Type to search'}
      >
        <Autocomplete options={buildings} placeholder="Search buildings" />
      </Field>
    </div>
  );
}
