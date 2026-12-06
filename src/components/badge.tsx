import type { ComponentProps, ReactNode } from 'react';
import { VARIANTS } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface BadgeProps extends Omit<ComponentProps<'span'>, 'children' | 'hidden'> {
  variant?: 'brand' | 'success' | 'warning' | 'danger' | 'info' | (string & {});
  value?: string | number | null;
  text?: string;
  max?: number;
  solid?: boolean;
  isDot?: boolean;
  count?: boolean;
  hidden?: boolean;
  children?: ReactNode;
}

/**
 * @component Badge
 * Shows a short label, a count or a status dot, inline or pinned to the corner of its children.
 *
 * With children the badge wraps them in `wu-badge-host` and pins a solid corner bubble to them.
 * With `count` it is a standalone solid count; with `isDot` a dot; otherwise an inline pill. A
 * number above `max` renders as `max+`, isolated left to right so it never reads `+max` in right
 * to left. A server component: it has no state and no effects.
 *
 * @renders wu-badge, wu-badge-host, wu-dot
 * @arg variant {brand | success | warning | danger | info} - Kit role modifier of the same name; secondary and unknown values render the neutral badge
 * @arg value {string | number} - Displayed content; 0 still displays; with children, null or undefined hides the corner bubble
 * @arg text {string} - Alias of `value` for label badges; `value` wins when both are given
 * @arg max {number} - Numeric cap; a larger numeric value renders as `max+`
 * @arg solid {boolean} [false] - Kit `solid` modifier on the inline pill
 * @arg isDot {boolean} [false] - Renders a `wu-dot` with no value; a corner dot is never hidden for lacking one
 * @arg count {boolean} [false] - Standalone solid count with no anchor element; danger when no `variant` is passed
 * @arg hidden {boolean} [false] - With children, hides the corner bubble and keeps the wrapped content; no effect without children
 * @block default - Content to pin the badge to, as children; the corner bubble is danger when no `variant` is passed
 * @attribute ...rest - Lands on `wu-badge-host` with children, else on the badge or dot; `className` is appended to the kit classes
 * @example tsx
 *   <Badge variant="success" text="Active" />
 * @example tsx
 *   <Badge value={unread} max={99}>
 *     <Button shape="square" icon="bell" aria-label="Notifications" />
 *   </Badge>
 * @example tsx
 *   <Badge count value={3} />
 * @since 1.0.0
 */
export function Badge({ variant, value, text, max, solid, isDot, count, hidden, children, className, ...rest }: BadgeProps) {
  const role = variant !== undefined && VARIANTS.includes(variant) ? variant : undefined;
  const countRole = variant === undefined ? 'danger' : role;
  const countClasses = classNames(...(isDot ? ['wu-dot'] : ['wu-badge', 'solid']), countRole);
  // `text` aliases `value`, whichever reads naturally for a count or a label.
  const resolved = value !== undefined && value !== null ? value : text;
  const hasValue = resolved !== undefined && resolved !== null;
  // A dot badge carries no value, so it must not be hidden for lacking one.
  const isHidden = Boolean(hidden) || (!hasValue && !isDot);
  // Only a number above `max` is capped to "N+"; text labels pass through untouched.
  const numericValue = Number(resolved);
  const numericMax = Number(max);
  const isOverflow = Number.isFinite(numericValue) && Number.isFinite(numericMax) && numericValue > numericMax;
  const display = isOverflow ? `${numericMax}+` : resolved;

  // Count bubbles and capped values isolate as LTR so "99+" never reads "+99" under RTL.
  if (hasNode(children)) {
    return (
      <span data-test-wu-badge-wrap="" {...rest} className={classNames('wu-badge-host', className)}>
        {children}
        {!isHidden && (
          <span className={`${countClasses} corner`} data-test-wu-badge="">
            {!isDot && <bdi dir="ltr">{display}</bdi>}
          </span>
        )}
      </span>
    );
  }

  if (count) {
    return (
      <span data-test-wu-badge="" {...rest} className={classNames(countClasses, className)}>
        {!isDot && <bdi dir="ltr">{display}</bdi>}
      </span>
    );
  }

  if (isDot) {
    return <span data-test-wu-badge="" {...rest} className={classNames('wu-dot', role, className)} />;
  }

  return (
    <span data-test-wu-badge="" {...rest} className={classNames('wu-badge', role, solid && 'solid', className)}>
      {isOverflow ? <bdi dir="ltr">{display}</bdi> : display}
    </span>
  );
}
