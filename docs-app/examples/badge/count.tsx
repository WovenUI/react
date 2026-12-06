import { Badge } from '@wovenui/react/components/badge';

export default function CountExample() {
  return (
    <>
      <Badge count value={3} />
      <Badge count variant="brand" value={12} />
      <Badge count variant="success" value={99} />
    </>
  );
}
