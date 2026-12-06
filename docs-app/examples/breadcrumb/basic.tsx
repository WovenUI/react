import { Breadcrumb } from '@wovenui/react/components/breadcrumb';

const items = [{ label: 'Breadcrumb', href: '#overview' }, { label: 'Items', href: '#items' }, { label: 'Links' }];

export default function BasicExample() {
  return <Breadcrumb items={items} />;
}
