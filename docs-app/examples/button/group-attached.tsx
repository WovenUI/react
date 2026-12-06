import { Button } from '@wovenui/react/components/button';
import { BtnGroup } from '@wovenui/react/components/btn-group';

export default function GroupAttachedExample() {
  return (
    <BtnGroup attached>
      <Button text="Day" />
      <Button active text="Week" />
      <Button text="Month" />
    </BtnGroup>
  );
}
