import { InputGroup } from '@wovenui/react/components/input-group';
import { Input } from '@wovenui/react/components/input';

export default function GroupSizesExample() {
  return (
    <>
      <InputGroup prepend="$">
        <Input size="sm" placeholder="Small" aria-label="Amount, small" />
      </InputGroup>
      <InputGroup prepend="$">
        <Input placeholder="Default" aria-label="Amount, default" />
      </InputGroup>
      <InputGroup prepend="$">
        <Input size="lg" placeholder="Large" aria-label="Amount, large" />
      </InputGroup>
    </>
  );
}
