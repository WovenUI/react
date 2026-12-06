import { useState } from 'react';
import { Breadcrumb } from '@wovenui/react/components/breadcrumb';

export default function ClickExample() {
  const [lastCrumb, setLastCrumb] = useState('none yet');
  const items = [
    { label: 'Properties', onClick: () => setLastCrumb('Properties') },
    { label: 'Riverside Tower', onClick: () => setLastCrumb('Riverside Tower') },
    { label: 'Unit 1204' },
  ];

  return (
    <>
      <Breadcrumb items={items} />
      <span className="wu-text sm muted" data-test-woven-crumb-clicked="">
        Last clicked: {lastCrumb}
      </span>
    </>
  );
}
