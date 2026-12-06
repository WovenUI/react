import { useState } from 'react';
import { Dropdown, type DropdownOptionObject } from '@wovenui/react/components/dropdown';

const propertyTypeOptions = ['Villa', 'Apartment', 'Townhouse'];

export default function CreateExample() {
  const [created, setCreated] = useState<DropdownOptionObject[]>([]);
  const options = [...propertyTypeOptions, ...created];

  const create = (term: string) => {
    const option = { value: term.toLowerCase(), label: term };
    setCreated([...created, option]);
    return option;
  };

  return <Dropdown filterable allowCreate options={options} placeholder="Pick or add a type" onCreate={create} />;
}
