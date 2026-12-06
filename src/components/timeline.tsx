import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';

export type TimelineProps = ComponentProps<'ol'>;

/**
 * @component Timeline
 * Lists events in order on a vertical rail.
 *
 * Renders the kit `wu-timeline` as an `ol`; each entry is a `TimelineItem`. When one item sets
 * `active`, the list reads as a progress rail: earlier items filled, the active one ringed, later
 * ones hollow. A server component: it has no state and no effects.
 *
 * @renders wu-timeline
 * @block default - The `TimelineItem` entries, as children
 * @attribute ...rest - Lands on the `wu-timeline` list; `className` is appended to the kit classes
 * @example tsx
 *   <Timeline>
 *     <TimelineItem title="Created" timestamp="09:14" description="Lead captured from the website form." meta="by Sara" />
 *     <TimelineItem title="Contacted" timestamp="11:02" description="First WhatsApp message sent." />
 *   </Timeline>
 * @example tsx
 *   <Timeline>
 *     <TimelineItem title="Offer accepted" timestamp="Mon" />
 *     <TimelineItem title="Site visit" timestamp="Thu" active description="Scheduled for Thursday." />
 *     <TimelineItem title="Lease signed" />
 *   </Timeline>
 * @since 1.0.0
 */
export function Timeline({ className, ...rest }: TimelineProps) {
  return <ol data-test-wu-timeline="" {...rest} className={classNames('wu-timeline', className)} />;
}
