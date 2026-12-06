import type { ComponentProps, ReactNode } from 'react';
import { VARIANTS } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface TimelineItemProps extends Omit<ComponentProps<'li'>, 'title' | 'children'> {
  title?: string;
  timestamp?: string;
  description?: string;
  meta?: string;
  variant?: 'brand' | 'success' | 'warning' | 'danger' | 'info' | (string & {});
  active?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
}

/**
 * @component TimelineItem
 * One event on a `Timeline`: title, time, body and a trailing meta line.
 *
 * Renders the kit `wu-timeline-item` as an `li`. The title paragraph renders when `title` or
 * `icon` is given; the children replace `description`. There is no completed state: earlier items
 * fill on their own once one item is `active`. A server component: it has no state and no
 * effects.
 *
 * @renders wu-timeline-item, wu-timeline-title, wu-timeline-time, wu-timeline-text
 * @arg title {string} - Kit `wu-timeline-title` paragraph
 * @arg timestamp {string} - Kit `wu-timeline-time` line under the title
 * @arg description {string} - Kit `wu-timeline-text` paragraph when no children are given
 * @arg meta {string} - A second `wu-timeline-time` line after the body, for example the actor
 * @arg variant {brand | success | warning | danger | info} - Kit role modifier on the item: marker color, plus a shape for success, warning and danger; other values render the default marker
 * @arg active {boolean} [false] - Marks the current step of a progress rail
 * @block default - Body content as children; replaces `description`
 * @block icon - Glyph inside the title paragraph, in an `aria-hidden` span
 * @attribute ...rest - Lands on the `wu-timeline-item` element; `className` is appended to the kit classes
 * @state aria-current - "step" while `active` is set
 * @example tsx
 *   <TimelineItem title="Bounced" variant="danger" timestamp="12:00" description="Check returned by the bank." />
 * @example tsx
 *   <TimelineItem title="Payment received" timestamp="Today" icon={<Icon icon="check" />}>
 *     <Tag variant="success" text="$8,500" />
 *   </TimelineItem>
 * @since 1.0.0
 */
export function TimelineItem({ title, timestamp, description, meta, variant, active, icon, children, className, ...rest }: TimelineItemProps) {
  const role = variant !== undefined && VARIANTS.includes(variant) ? variant : undefined;
  const hasIcon = hasNode(icon);

  return (
    <li aria-current={active ? 'step' : undefined} data-test-wu-timeline-item="" {...rest} className={classNames('wu-timeline-item', role, className)}>
      {(title || hasIcon) && (
        <p className="wu-timeline-title" data-test-wu-timeline-title="">
          {hasIcon && (
            <>
              <span aria-hidden="true">{icon}</span>{' '}
            </>
          )}
          {title}
        </p>
      )}
      {timestamp && (
        <span className="wu-timeline-time" data-test-wu-timeline-timestamp="">
          {timestamp}
        </span>
      )}
      {hasNode(children)
        ? children
        : description && (
            <p className="wu-timeline-text" data-test-wu-timeline-description="">
              {description}
            </p>
          )}
      {meta && (
        <span className="wu-timeline-time" data-test-wu-timeline-meta="">
          {meta}
        </span>
      )}
    </li>
  );
}
