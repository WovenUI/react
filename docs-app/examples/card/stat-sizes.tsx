import { Stat } from '@wovenui/react/components/stat';

export default function StatSizesExample() {
  return (
    <>
      <Stat size="sm" label="Small" value="37" />
      <Stat label="Default" value="37" />
      <Stat size="lg" label="Large" value="37" />
    </>
  );
}
