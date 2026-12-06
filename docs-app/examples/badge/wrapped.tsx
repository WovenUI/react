import { Badge } from '@wovenui/react/components/badge';
import { Button } from '@wovenui/react/components/button';

export default function WrappedExample() {
  return (
    <Badge variant="danger" value={5}>
      <Button icon="envelope" shape="square" aria-label="Messages" />
    </Badge>
  );
}
