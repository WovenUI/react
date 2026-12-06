import { Progress } from '@wovenui/react/components/progress';

export default function BarSizesExample() {
  return (
    <>
      <Progress value={50} size="sm" aria-label="Small" />
      <Progress value={50} aria-label="Default" />
      <Progress value={50} size="lg" aria-label="Large" />
    </>
  );
}
