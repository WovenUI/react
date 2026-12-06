import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { useDialogs } from '@wovenui/react/services/dialogs';

export default function ServiceExample() {
  const [result, setResult] = useState('none yet');
  const dialogs = useDialogs();
  const ask = async () => {
    const confirmed = await dialogs.confirm({
      title: 'Archive unit?',
      message: 'Unit 1204 will leave the active list.',
      confirmText: 'Archive',
    });
    setResult(confirmed ? 'confirmed' : 'canceled');
  };

  return (
    <>
      <Button text="Confirm" onClick={ask} />
      <span className="wu-text sm muted">Result: {result}</span>
    </>
  );
}
