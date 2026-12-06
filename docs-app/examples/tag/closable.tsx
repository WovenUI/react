import { useState } from 'react';
import { Tag } from '@wovenui/react/components/tag';

export default function ClosableExample() {
  const [lastClosed, setLastClosed] = useState('none yet');

  return (
    <>
      <Tag variant="info" closable text="Closable" onClose={() => setLastClosed('Closable')} />
      <span className="wu-text sm muted">Last closed: {lastClosed}</span>
    </>
  );
}
