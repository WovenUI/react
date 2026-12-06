import { Timeline } from '@wovenui/react/components/timeline';
import { TimelineItem } from '@wovenui/react/components/timeline-item';

export default function ProgressExample() {
  return (
    <Timeline>
      <TimelineItem title="Offer accepted (completed)" timestamp="Mon" />
      <TimelineItem title="Site visit" timestamp="Thu" active description="Scheduled for Thursday." />
      <TimelineItem title="Lease signed" />
    </Timeline>
  );
}
