import { ProgressCircle } from '@wovenui/react/components/progress-circle';

export default function CircleSizesExample() {
  return (
    <>
      <ProgressCircle value={45} size="sm" showText aria-label="Small" />
      <ProgressCircle value={75} showText aria-label="Default" />
      <ProgressCircle value={90} size="lg" showText aria-label="Large" />
    </>
  );
}
