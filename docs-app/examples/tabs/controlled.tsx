import { useState } from 'react';
import { Tabs } from '@wovenui/react/components/tabs';
import { Text } from '@wovenui/react/components/text';

const tabs = [
  { id: 'overview', label: 'Overview', icon: 'squares-four' },
  { id: 'lease', label: 'Lease', icon: 'file-text', count: 1 },
  { id: 'checks', label: 'Checks', icon: 'bank', count: 4 },
  { id: 'maintenance', label: 'Maintenance', icon: 'wrench', disabled: true },
];

const panels: Record<string, string> = {
  overview: 'Unit 1204, Riverside Tower, 2BR, river view, currently leased.',
  lease: 'Leased to Carlos Rivera, $8,500/month, renews Dec 31, 2026.',
  checks: '4 post-dated checks on file, next due Sep 1, 2026.',
  maintenance: 'No open maintenance requests.',
};

export default function ControlledExample() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab}>
      {(tabId) => tabId && <Text text={panels[tabId]} />}
    </Tabs>
  );
}
