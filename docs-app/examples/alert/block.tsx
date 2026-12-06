import { Alert } from '@wovenui/react/components/alert';

export default function BlockExample() {
  return (
    <Alert variant="warning">
      <strong className="wu-alert-title">Document expiring</strong>
      <p>
        The trade license for Lakeside Heights expires in <strong>12 days</strong>.
      </p>
    </Alert>
  );
}
