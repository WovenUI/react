import { Tabs } from '@wovenui/react/components/tabs';
import { Text } from '@wovenui/react/components/text';

const tabs = [
  { id: 'overview', label: 'Overview', icon: 'squares-four' },
  { id: 'lease', label: 'Lease', icon: 'file-text', count: 1 },
  { id: 'checks', label: 'Checks', icon: 'bank', count: 4 },
  { id: 'maintenance', label: 'Maintenance', icon: 'wrench', disabled: true },
];

export default function VariantsExample() {
  return (
    <div className="flex col gap-6">
      <Tabs tabs={tabs} variant="underline">
        {(tabId) => <Text text={`Panel for ${tabId}.`} />}
      </Tabs>
      <Tabs tabs={tabs} variant="pills">
        {(tabId) => <Text text={`Panel for ${tabId}.`} />}
      </Tabs>
      <Tabs tabs={tabs} variant="enclosed">
        {(tabId) => <Text text={`Panel for ${tabId}.`} />}
      </Tabs>
    </div>
  );
}
