import { Checkbox } from '@wovenui/react/components/checkbox';

export default function SizesExample() {
  return (
    <>
      <Checkbox size="sm" checked label="Small" />
      <Checkbox checked label="Default" />
      <Checkbox size="lg" checked label="Large" />
    </>
  );
}
