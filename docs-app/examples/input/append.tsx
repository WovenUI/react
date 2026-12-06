import { InputGroup } from '@wovenui/react/components/input-group';
import { Input } from '@wovenui/react/components/input';

export default function AppendExample() {
  return (
    <InputGroup append="USD / month">
      <Input placeholder="0" aria-label="Monthly rent" />
    </InputGroup>
  );
}
