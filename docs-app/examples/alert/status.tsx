import { Alert } from '@wovenui/react/components/alert';

export default function StatusExample() {
  return (
    <Alert variant="info" title="Sync scheduled" description="Listings refresh every night at 02:00." role="status" />
  );
}
