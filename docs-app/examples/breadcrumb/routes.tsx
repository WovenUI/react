import { Breadcrumb } from '@wovenui/react/components/breadcrumb';

const items = [
  { label: 'Components', href: '/react/docs/' },
  { label: 'Page header', href: '/react/docs/page-header' },
];

export default function RoutesExample() {
  return <Breadcrumb items={items} compact parentsOnly />;
}
