import { Timeline } from '@wovenui/react/components/timeline';
import { TimelineItem } from '@wovenui/react/components/timeline-item';

export default function BasicExample() {
  return (
    <Timeline>
      <TimelineItem
        title="Created"
        timestamp="09:14"
        description="Lead captured from the website form."
        meta="by Sara"
      />
      <TimelineItem title="Contacted" timestamp="11:02" description="First message sent." />
    </Timeline>
  );
}
