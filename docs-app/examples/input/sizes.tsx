import { Input } from '@wovenui/react/components/input';

export default function SizesExample() {
  return (
    <>
      <Input size="sm" placeholder="Small" aria-label="Search, small" />
      <Input placeholder="Default" aria-label="Search, default" />
      <Input size="lg" placeholder="Large" aria-label="Search, large" />
    </>
  );
}
