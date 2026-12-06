import { Alert } from '@wovenui/react/components/alert';

export default function VariantsExample() {
  return (
    <>
      <Alert title="Default alert" />
      <Alert variant="brand" title="Brand alert" />
      <Alert variant="success" title="Success alert" />
      <Alert variant="warning" title="Warning alert" />
      <Alert variant="danger" title="Danger alert" />
      <Alert variant="info" title="Info alert" />
    </>
  );
}
