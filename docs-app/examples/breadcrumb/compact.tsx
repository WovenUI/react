import { Breadcrumb } from '@wovenui/react/components/breadcrumb';

const items = [{ label: 'Breadcrumb', href: '#overview' }, { label: 'Styles', href: '#styles' }, { label: 'Compact' }];

export default function CompactExample() {
  return <Breadcrumb items={items} compact />;
}
