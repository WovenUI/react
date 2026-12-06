import { useState } from 'react';
import { Tabs } from '@wovenui/react/components/tabs';

const tabs = [
  { id: 'overview', label: 'Overview', icon: 'squares-four' },
  { id: 'lease', label: 'Lease', icon: 'file-text', count: 1 },
  { id: 'checks', label: 'Checks', icon: 'bank', count: 4 },
  { id: 'maintenance', label: 'Maintenance', icon: 'wrench', disabled: true },
];

export default function IconSlotExample() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <Tabs
      tabs={tabs}
      activeTab={activeTab}
      onChange={setActiveTab}
      icon={(tab) => <span aria-hidden="true">{tab.count ? '●' : '○'}</span>}
    />
  );
}
