import { Icon } from '@wovenui/react/components/icon';
import { Tag } from '@wovenui/react/components/tag';
import { Timeline } from '@wovenui/react/components/timeline';
import { TimelineItem } from '@wovenui/react/components/timeline-item';

export default function BlocksExample() {
  return (
    <Timeline>
      <TimelineItem title="Payment received" timestamp="Today" icon={<Icon icon="check" />}>
        <Tag variant="success" text="$8,500" />
      </TimelineItem>
    </Timeline>
  );
}
