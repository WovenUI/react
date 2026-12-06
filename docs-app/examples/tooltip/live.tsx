import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';

export default function LiveExample() {
  const [clicks, setClicks] = useState(0);
  const bump = () => {
    setClicks((value) => value + 1);
  };

  return <Button text="Click while hovering" onClick={bump} data-tooltip={`Clicked ${clicks} times`} />;
}
