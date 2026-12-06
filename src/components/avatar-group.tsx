import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';

export type AvatarGroupProps = ComponentProps<'div'>;

/**
 * @component AvatarGroup
 * Overlaps several avatars into one stack, for assignees and participants.
 *
 * Takes no props of its own. Pass `role="group"` and an `aria-label` when the stack names a set
 * of people; an overflow count is an ordinary `Avatar` with initials such as `+3`. A server
 * component: it has no state and no effects.
 *
 * @renders wu-avatar-group
 * @block default - The `Avatar` items, as children
 * @attribute ...rest - Lands on the `wu-avatar-group` element; `className` is appended to the kit classes
 * @example tsx
 *   <AvatarGroup>
 *     <Avatar initials="AM" />
 *     <Avatar initials="SQ" />
 *   </AvatarGroup>
 * @example tsx
 *   <AvatarGroup role="group" aria-label="Assignees">
 *     <Avatar initials="AM" size="sm" />
 *     <Avatar initials="+3" size="sm" />
 *   </AvatarGroup>
 * @since 1.0.0
 */
export function AvatarGroup({ className, ...rest }: AvatarGroupProps) {
  return <div data-test-wu-avatar-group="" {...rest} className={classNames('wu-avatar-group', className)} />;
}
