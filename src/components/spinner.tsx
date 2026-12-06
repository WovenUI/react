import type { ComponentProps } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';

export interface SpinnerProps extends ComponentProps<'span'> {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
}

/**
 * @component Spinner
 * An indeterminate loading indicator.
 *
 * Renders a `span` with `role="status"` and `aria-label="Loading"`. It draws in the current text
 * color, so a parent text color tints it. A server component: it has no state and no effects.
 *
 * @renders wu-spinner
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg`; xs renders `sm`, xl renders `lg`; omit for the default size
 * @attribute ...rest - Lands on the `span`; `className` is appended to the kit classes; pass `aria-label` to replace "Loading"
 * @state role - `status`, with `aria-label="Loading"`
 * @example tsx
 *   <Spinner />
 * @example tsx
 *   <span className="text-brand"><Spinner size="lg" /></span>
 * @since 1.0.0
 */
export function Spinner({ size, className, ...rest }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Loading"
      data-test-wu-spinner=""
      {...rest}
      className={classNames('wu-spinner', lookup(SIZE_MAP, size), className)}
    />
  );
}
