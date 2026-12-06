import { PageHeader } from '@wovenui/react/components/page-header';
import { Breadcrumb } from '@wovenui/react/components/breadcrumb';

const crumbs = [{ label: 'Properties', href: '/react/docs/recipes/' }];

export default function BreadcrumbExample() {
  return <PageHeader title="Riverside Tower" breadcrumb={<Breadcrumb items={crumbs} compact parentsOnly />} />;
}
