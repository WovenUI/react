import type { ComponentProps, CSSProperties } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';

// Ring roles the kit supports; brand is the default ring. strokeWidth has no kit equivalent.
const ROLES: readonly string[] = Object.freeze(['success', 'danger', 'warning', 'info']);

export interface ProgressCircleProps extends Omit<ComponentProps<'div'>, 'children'> {
  value?: number | string;
  variant?: 'success' | 'danger' | 'warning' | 'info' | (string & {});
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  showText?: boolean;
}

/**
 * @component ProgressCircle
 * Shows a percentage as a ring, with an optional value at its center.
 *
 * Renders an element with `role="progressbar"` and sets `--wu-progress-circle--Value` for the kit
 * ring. The value is clamped to 0 through 100; non-numeric input renders 0. `strokeWidth` has no
 * kit equivalent and is not a prop. A server component: it has no state and no effects.
 *
 * @renders wu-progress-circle, wu-progress-circle-label
 * @arg value {number} [0] - Percentage, clamped to 0 through 100
 * @arg variant {success | danger | warning | info} - Kit role modifier for the ring; brand, secondary and unknown values render the default brand ring
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg`; xs renders `sm`, xl renders `lg`; omit for the default size
 * @arg showText {boolean} [false] - Renders the value with a percent sign in `wu-progress-circle-label` at the center
 * @attribute ...rest - Lands on the `wu-progress-circle` element; `className` is appended to the kit classes; pass `aria-label` to name it
 * @state aria-valuenow - The clamped value, with `aria-valuemin` 0 and `aria-valuemax` 100, on the progressbar
 * @example tsx
 *   <ProgressCircle value={75} showText />
 * @example tsx
 *   <ProgressCircle value={45} variant="success" showText size="sm" />
 * @since 1.0.0
 */
export function ProgressCircle({ value, variant, size, showText, className, ...rest }: ProgressCircleProps) {
  const raw = Number(value);
  const clamped = Number.isNaN(raw) ? 0 : Math.min(100, Math.max(0, raw));
  const role = variant !== undefined && ROLES.includes(variant) ? variant : undefined;

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ '--wu-progress-circle--Value': clamped } as CSSProperties}
      data-test-wu-progress-circle=""
      {...rest}
      className={classNames('wu-progress-circle', role, lookup(SIZE_MAP, size), className)}
    >
      {showText && (
        <span className="wu-progress-circle-label" data-test-wu-progress-circle-label="">
          {`${clamped}%`}
        </span>
      )}
    </div>
  );
}
