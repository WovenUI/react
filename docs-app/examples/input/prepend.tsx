import { InputGroup } from '@wovenui/react/components/input-group';
import { Input } from '@wovenui/react/components/input';

export default function PrependExample() {
  return (
    <InputGroup prepend="https://">
      <Input placeholder="your-domain.com" aria-label="Website domain" />
    </InputGroup>
  );
}
