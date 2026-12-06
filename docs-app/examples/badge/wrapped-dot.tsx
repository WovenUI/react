import { Badge } from '@wovenui/react/components/badge';
import { Button } from '@wovenui/react/components/button';

export default function WrappedDotExample() {
  return (
    <Badge variant="success" isDot>
      <Button icon="bell" shape="square" aria-label="Notifications" />
    </Badge>
  );
}
