import { Button } from '@wovenui/react/components/button';
import { BtnGroup } from '@wovenui/react/components/btn-group';

export default function GroupSpacedExample() {
  return (
    <BtnGroup>
      <Button text="Left" />
      <Button text="Middle" />
      <Button text="Right" />
    </BtnGroup>
  );
}
