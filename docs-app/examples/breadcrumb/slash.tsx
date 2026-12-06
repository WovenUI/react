import { Breadcrumb } from '@wovenui/react/components/breadcrumb';

const items = [
  { label: 'Breadcrumb', href: '#overview' },
  { label: 'Styles', href: '#styles' },
  { label: 'Slash separator' },
];

export default function SlashExample() {
  return <Breadcrumb items={items} separator="slash" />;
}
