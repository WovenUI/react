import { Badge } from '@wovenui/react/components/badge';

export default function VariantsExample() {
  return (
    <>
      <Badge value="Default" />
      <Badge variant="brand" value="Brand" />
      <Badge variant="success" value="Success" />
      <Badge variant="warning" value="Warning" />
      <Badge variant="danger" value="Danger" />
      <Badge variant="info" value="Info" />
    </>
  );
}
