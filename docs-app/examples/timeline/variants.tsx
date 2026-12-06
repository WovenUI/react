import { Timeline } from '@wovenui/react/components/timeline';
import { TimelineItem } from '@wovenui/react/components/timeline-item';

export default function VariantsExample() {
  return (
    <Timeline>
      <TimelineItem title="Brand" variant="brand" timestamp="12:00" description="Brand marker." />
      <TimelineItem title="Success" variant="success" timestamp="12:00" description="Success marker." />
      <TimelineItem title="Warning" variant="warning" timestamp="12:00" description="Warning marker." />
      <TimelineItem title="Danger" variant="danger" timestamp="12:00" description="Danger marker." />
      <TimelineItem title="Info" variant="info" timestamp="12:00" description="Info marker." />
    </Timeline>
  );
}
