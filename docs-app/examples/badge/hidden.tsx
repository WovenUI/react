import { Badge } from '@wovenui/react/components/badge';
import { Button } from '@wovenui/react/components/button';

export default function HiddenExample() {
  return (
    <Badge variant="danger" value={7} hidden>
      <Button icon="chat-circle" shape="square" aria-label="Chats" />
    </Badge>
  );
}
