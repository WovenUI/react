import { Tabs } from '@wovenui/react/components/tabs';
import { Text } from '@wovenui/react/components/text';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'lease', label: 'Lease' },
  { id: 'checks', label: 'Checks' },
];

export default function UncontrolledExample() {
  return <Tabs tabs={tabs}>{(tabId) => <Text text={`Active: ${tabId}`} />}</Tabs>;
}
