import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Progress } from '@wovenui/react/components/progress';

export default function LiveExample() {
  const [value, setValue] = useState(62);
  const bump = () => {
    setValue(value >= 100 ? 0 : value + 10);
  };

  return (
    <>
      <Progress value={value} showText aria-label="Upload" />
      <div>
        <Button
          size="sm"
          text="Bump progress"
          onClick={bump}
          data-tooltip={`Now at ${value}%`}
          data-test-woven-bump-progress=""
        />
      </div>
    </>
  );
}
