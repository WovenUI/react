'use client';

import { forwardRef, type ChangeEvent, type ComponentProps, type ReactNode } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { resolveStatus } from './-field-status';

type NativeProps = Omit<ComponentProps<'label'>, 'onChange' | 'children'>;

export interface ToggleProps extends NativeProps {
  checked?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  disabled?: boolean;
  required?: boolean;
  status?: 'error' | 'warning' | 'success' | (string & {});
  invalid?: boolean;
  valid?: boolean;
  describedBy?: string;
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  children?: ReactNode;
}

/**
 * @component Toggle
 * On and off switch built on a native checkbox with `role="switch"`.
 *
 * Renders a kit `wu-toggle` label around a `wu-toggle-input` checkbox; the children become the
 * `wu-toggle-label` text. Controlled: update `checked` from `onChange`; without `checked` the
 * switch keeps its own state. The native checked state is what assistive technology reads, so no
 * `aria-checked` is set. A client component: it owns the change handler.
 *
 * @renders wu-toggle, wu-toggle-input, wu-toggle-label
 * @arg checked {boolean} - On or off state; controlled
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg` switch and label; xs renders sm and xl renders lg; omitted renders the kit default
 * @arg disabled {boolean} [false] - Native `disabled`; the kit dims the switch
 * @arg required {boolean} [false] - Sets `aria-required="true"` on the input
 * @arg status {error | warning | success} - Writes `data-wu-status` on the input; error also sets `aria-invalid`; wins over `invalid` and `valid`
 * @arg invalid {boolean} [false] - Alias of `status="error"`
 * @arg valid {boolean} [false] - Alias of `status="success"`
 * @arg describedBy {string} - `aria-describedby` on the input
 * @callback onChange (checked, event) - Change event, with the new checked boolean first
 * @block default - Label text in the kit `wu-toggle-label`, inside the label element, as children
 * @attribute ...rest - Lands on the `wu-toggle` label, not on the input; `aria-label` and `aria-labelledby` go to the input; `className` is appended to the kit classes
 * @state data-wu-status - On the input: the resolved status
 * @state aria-invalid - On the input: "true" while the status is error
 * @state aria-required - On the input: "true" while `required` is set
 * @example tsx
 *   <Toggle checked={autopay} onChange={setAutopay} aria-label="Autopay" />
 * @example tsx
 *   <Toggle size="sm" checked={autopay} onChange={setAutopay}>Small</Toggle>
 * @example tsx
 *   <Toggle disabled checked aria-label="Locked" />
 * @since 1.0.0
 */
export const Toggle = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLLabelElement, ToggleProps>(function Toggle({
  checked,
  size,
  disabled,
  required,
  status: statusWord,
  invalid,
  valid,
  describedBy,
  onChange,
  children,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...rest
}, callerRef) {
  const status = resolveStatus({ status: statusWord, invalid, valid });

  return (
    <label data-test-wu-toggle="" {...rest} ref={callerRef} className={classNames('wu-toggle', lookup(SIZE_MAP, size), className)}>
      {/* A native checkbox exposes its own checked state to role="switch"; aria-checked would duplicate it. */}
      <input
        type="checkbox"
        role="switch"
        className="wu-toggle-input"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-invalid={status === 'error' ? 'true' : undefined}
        data-wu-status={status ?? undefined}
        aria-describedby={describedBy}
        aria-required={required ? 'true' : undefined}
        data-test-wu-toggle-input=""
        onChange={(event) => onChange?.(event.target.checked, event)}
      />
      {hasNode(children) ? <span className="wu-toggle-label">{children}</span> : null}
    </label>
  );
}), { displayName: 'Toggle' });
