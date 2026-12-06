import { Accordion } from '@wovenui/react/components/accordion';
import { Tag } from '@wovenui/react/components/tag';
import { Text } from '@wovenui/react/components/text';

const items = [
  { id: 'unit-details', title: 'Unit details', content: 'Unit 1204, Riverside Tower, 2BR, river view, 1,450 sqft.' },
  { id: 'lease-terms', title: 'Lease terms', content: '$8,500/month, 12-month term, renews Dec 31, 2026.' },
  { id: 'check-schedule', title: 'Check schedule', content: '4 post-dated checks, next due Sep 1, 2026.' },
  {
    id: 'maintenance-log',
    title: 'Maintenance log',
    content: 'No open requests. Last service: AC, Jun 12, 2026.',
    disabled: true,
  },
];

export default function BlockExample() {
  return (
    <Accordion items={items}>
      {(entry) => (
        <>
          <Text size="sm" text={entry.content} />
          <Tag variant="info" text={entry.id} />
        </>
      )}
    </Accordion>
  );
}
