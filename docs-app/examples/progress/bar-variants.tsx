import { Progress } from '@wovenui/react/components/progress';

export default function BarVariantsExample() {
  return (
    <>
      <Progress value={60} aria-label="Upload" />
      <Progress value={100} variant="success" aria-label="Rent collected" />
      <Progress value={80} variant="warning" aria-label="Storage quota" />
      <Progress value={95} variant="danger" aria-label="Seat limit" />
      <Progress value={45} variant="info" aria-label="Occupancy" />
    </>
  );
}
