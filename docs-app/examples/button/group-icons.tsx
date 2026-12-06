import { Button } from '@wovenui/react/components/button';
import { BtnGroup } from '@wovenui/react/components/btn-group';

export default function GroupIconsExample() {
  return (
    <BtnGroup attached>
      <Button shape="square" icon="caret-left" aria-label="Previous" />
      <Button shape="square" icon="caret-right" aria-label="Next" />
    </BtnGroup>
  );
}
