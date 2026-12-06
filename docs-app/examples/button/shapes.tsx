import { Button } from '@wovenui/react/components/button';

export default function ShapesExample() {
  return (
    <>
      <Button variant="brand" shape="square" icon="plus" aria-label="Add" />
      <Button shape="circle" icon="x" aria-label="Close" />
    </>
  );
}
