import { ProgressCircle } from '@wovenui/react/components/progress-circle';

export default function CircleVariantsExample() {
  return (
    <>
      <ProgressCircle value={60} showText aria-label="Upload" />
      <ProgressCircle value={100} variant="success" showText aria-label="Rent collected" />
      <ProgressCircle value={80} variant="warning" showText aria-label="Storage quota" />
      <ProgressCircle value={95} variant="danger" showText aria-label="Seat limit" />
      <ProgressCircle value={45} variant="info" showText aria-label="Occupancy" />
    </>
  );
}
