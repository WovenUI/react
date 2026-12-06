'use client';

import { forwardRef, useId, type ComponentProps } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';

// Fill roles the kit supports; brand is the default fill. striped has no kit equivalent.
const ROLES: readonly string[] = Object.freeze(['success', 'danger', 'warning', 'info']);

export interface ProgressProps extends Omit<ComponentProps<'progress'>, 'value' | 'max' | 'children'> {
  value?: number | string;
  variant?: 'success' | 'danger' | 'warning' | 'info' | (string & {});
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  indeterminate?: boolean;
  showText?: boolean;
  label?: string;
}

/**
 * @component Progress
 * Shows how far a task has run as a native progress bar.
 *
 * Renders a native `progress` with `max="100"`. Without a value attribute (`indeterminate`) the
 * kit shows its sliding segment. The value is clamped to 0 through 100; non-numeric input renders
 * 0. `striped` has no kit equivalent and is not a prop. A client component: it calls `useId` for
 * the label link.
 *
 * @renders wu-progress, wu-progress-label
 * @arg value {number} [0] - Native value, clamped to 0 through 100
 * @arg variant {success | danger | warning | info} - Kit role modifier for the fill; brand, secondary and unknown values render the default brand fill
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg`; xs renders `sm`, xl renders `lg`; omit for the default height
 * @arg indeterminate {boolean} [false] - Omits the value attribute, so the kit shows its sliding segment
 * @arg showText {boolean} [false] - Renders a `wu-progress-label` above the bar, linked with `htmlFor`
 * @arg label {string} - Label text when `showText` is set; defaults to the value with a percent sign
 * @attribute ...rest - Lands on the `progress` element, not on the label; `className` is appended to the kit classes; pass `aria-label` when there is no visible label
 * @example tsx
 *   <Progress value={35} showText label="7 of 20 units" />
 * @example tsx
 *   <Progress value={60} variant="success" size="lg" />
 * @example tsx
 *   <Progress indeterminate aria-label="Loading" />
 * @since 1.0.0
 */
export const Progress = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLProgressElement, ProgressProps>(function Progress({ value, variant, size, indeterminate, showText, label, className, ...rest }, callerRef) {
  const id = `${useId()}-progress`;
  const raw = Number(value);
  const clamped = Number.isNaN(raw) ? 0 : Math.min(100, Math.max(0, raw));
  const role = variant !== undefined && ROLES.includes(variant) ? variant : undefined;

  return (
    <>
      {showText && (
        <label className="wu-progress-label" htmlFor={id} data-test-wu-progress-label="">
          <span>{label ?? `${clamped}%`}</span>
        </label>
      )}
      <progress
        id={id}
        value={indeterminate ? undefined : clamped}
        max="100"
        data-test-wu-progress=""
        {...rest}
        ref={callerRef}
        className={classNames('wu-progress', role, lookup(SIZE_MAP, size), className)}
      />
    </>
  );
}), { displayName: 'Progress' });
