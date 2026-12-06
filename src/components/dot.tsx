import type { ComponentProps } from 'react';
import { VARIANTS } from '../utils/constants';
import { classNames } from '../utils/-class-names';

export interface DotProps extends Omit<ComponentProps<'span'>, 'children'> {
  variant?: 'brand' | 'success' | 'warning' | 'danger' | 'info' | (string & {});
  pulse?: boolean;
}

/**
 * @component Dot
 * Marks a status with a small colored dot.
 *
 * Renders an empty `span` with no role. The kit draws a distinct shape per role, so color is not
 * the only signal; still pair the dot with visible text and pass `aria-hidden`. A server
 * component: it has no state and no effects.
 *
 * @renders wu-dot
 * @arg variant {brand | success | warning | danger | info} - Kit role modifier of the same name; secondary and unknown values render the neutral dot
 * @arg pulse {boolean} [false] - Kit `animated` modifier: a fading ring for live status, only when the user allows motion
 * @attribute ...rest - Lands on the `span`; `className` is appended to the kit classes
 * @example tsx
 *   <Dot variant="success" aria-hidden /> Online
 * @example tsx
 *   <Dot variant="danger" pulse />
 * @since 1.0.0
 */
export function Dot({ variant, pulse, className, ...rest }: DotProps) {
  const role = variant !== undefined && VARIANTS.includes(variant) ? variant : undefined;

  return <span data-test-wu-dot="" {...rest} className={classNames('wu-dot', role, pulse && 'animated', className)} />;
}
