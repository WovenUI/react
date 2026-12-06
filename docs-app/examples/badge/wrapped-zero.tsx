import { Badge } from '@wovenui/react/components/badge';
import { Button } from '@wovenui/react/components/button';

export default function WrappedZeroExample() {
  return (
    <Badge variant="brand" value={0}>
      <Button icon="star" shape="square" aria-label="Favorites" />
    </Badge>
  );
}
