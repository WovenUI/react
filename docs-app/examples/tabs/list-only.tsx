import { useState } from 'react';
import { Tabs } from '@wovenui/react/components/tabs';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'lease', label: 'Lease' },
  { id: 'checks', label: 'Checks' },
];

export default function ListOnlyExample() {
  const [activeTab, setActiveTab] = useState('overview');

  return <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />;
}
