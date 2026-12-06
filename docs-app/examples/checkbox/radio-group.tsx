import { useState } from 'react';
import { Radio } from '@wovenui/react/components/radio';

export default function RadioGroupExample() {
  const [propertyType, setPropertyType] = useState<string | undefined>('apartment');

  return (
    <>
      <div className="wu-check-group">
        <Radio
          name="property-type"
          value="apartment"
          checked={propertyType === 'apartment'}
          label="Apartment"
          onChange={setPropertyType}
        />
        <Radio
          name="property-type"
          value="villa"
          checked={propertyType === 'villa'}
          label="Villa"
          onChange={setPropertyType}
        />
        <Radio
          name="property-type"
          value="townhouse"
          checked={propertyType === 'townhouse'}
          label="Townhouse"
          onChange={setPropertyType}
        />
      </div>
      <span className="wu-text sm muted">Selected: {propertyType}</span>
    </>
  );
}
