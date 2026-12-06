import { DetailPage } from '@wovenui/react/components/detail-page';
import { Text } from '@wovenui/react/components/text';

const crumbs = [{ label: 'Page recipes', href: '/react/docs/recipes/' }];

export default function DetailFallbackExample() {
  return (
    <DetailPage
      crumbs={crumbs}
      titleFallback="Unnamed contact"
      body={<Text size="sm" muted text="The record has no name." />}
    />
  );
}
