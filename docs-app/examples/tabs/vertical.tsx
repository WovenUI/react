import { useState } from 'react';
import { Tabs } from '@wovenui/react/components/tabs';
import { Text } from '@wovenui/react/components/text';

const tabs = [
  { id: 'overview', label: 'Overview', icon: 'squares-four' },
  { id: 'lease', label: 'Lease', icon: 'file-text', count: 1 },
  { id: 'checks', label: 'Checks', icon: 'bank', count: 4 },
  { id: 'maintenance', label: 'Maintenance', icon: 'wrench', disabled: true },
];

export default function VerticalExample() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <Tabs tabs={tabs} vertical activeTab={activeTab} onChange={setActiveTab}>
      {(tabId) => <Text text={`Panel for ${tabId}.`} />}
    </Tabs>
  );
}
