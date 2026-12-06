import { Radio } from '@wovenui/react/components/radio';

export default function RadioSizesExample() {
  return (
    <>
      <Radio name="radio-size-sm" size="sm" checked label="Small" />
      <Radio name="radio-size-md" checked label="Default" />
      <Radio name="radio-size-lg" size="lg" checked label="Large" />
    </>
  );
}
