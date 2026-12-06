'use client';

import { forwardRef, useLayoutEffect, useRef, type ChangeEvent, type ComponentProps } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { resolveStatus } from './-field-status';

type NativeProps = Omit<ComponentProps<'label'>, 'onChange' | 'children'>;

export interface CheckboxProps extends NativeProps {
  checked?: boolean;
  label?: string;
  value?: string;
  disabled?: boolean;
  indeterminate?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  required?: boolean;
  status?: 'error' | 'warning' | 'success' | (string & {});
  invalid?: boolean;
  valid?: boolean;
  describedBy?: string;
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
}

/**
 * @component Checkbox
 * Toggles one boolean option with a native checkbox inside its label.
 *
 * Controlled: `checked` sets the state and `onChange` reports the new value; update it there.
 * Without `checked` the checkbox keeps its own state. `indeterminate` is written to the DOM
 * property on mount and whenever it changes. Inside a `Field` the field wires the label link,
 * status and description; outside one, pass `status` and `describedBy` directly. A client
 * component: it owns the change handler and the indeterminate property.
 *
 * @renders wu-checkbox, wu-checkbox-input, wu-checkbox-label
 * @arg checked {boolean} - Checked state; controlled
 * @arg label {string} - Visible label inside the label element, kit `wu-checkbox-label`
 * @arg value {string} - Native `value` attribute
 * @arg disabled {boolean} [false] - Native `disabled` attribute; the kit dims the control and label
 * @arg indeterminate {boolean} [false] - Sets the DOM `indeterminate` property; the kit draws a dash
 * @arg size {xs | sm | md | lg | xl} [md] - Kit `sm` or `lg`; xs renders `sm`, xl renders `lg`, md adds no modifier
 * @arg required {boolean} [false] - Sets `aria-required="true"` on the input
 * @arg status {error | warning | success} - Written as `data-wu-status` on the input; error also sets `aria-invalid`; wins over `invalid` and `valid`
 * @arg invalid {boolean} [false] - Alias for `status="error"`
 * @arg valid {boolean} [false] - Alias for `status="success"`
 * @arg describedBy {string} - `aria-describedby` on the input, for a message outside a Field
 * @callback onChange (checked, event) - Change event, with the new checked boolean first
 * @attribute ...rest - Lands on the `wu-checkbox` label element, not on the input; `aria-label` and `aria-labelledby` go to the input; `className` is appended to the kit classes
 * @state aria-invalid - `true` on the input while the status is error
 * @state data-wu-status - The resolved status on the input
 * @state aria-required - `true` on the input while `required` is set
 * @example tsx
 *   <Checkbox checked={includeArchived} label="Include archived units" onChange={setIncludeArchived} />
 * @example tsx
 *   <Checkbox indeterminate label="Some selected" />
 * @example tsx
 *   <div className="wu-check-group">
 *     <Checkbox size="sm" checked label="Small" onChange={setSmall} />
 *     <Checkbox disabled label="Disabled unchecked" />
 *   </div>
 * @since 1.0.0
 */
export const Checkbox = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLLabelElement, CheckboxProps>(function Checkbox({
  checked,
  label,
  value,
  disabled,
  indeterminate,
  size,
  required,
  status: statusWord,
  invalid,
  valid,
  describedBy,
  onChange,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...rest
}, callerRef) {
  const status = resolveStatus({ status: statusWord, invalid, valid });
  const input = useRef<HTMLInputElement>(null);

  // `indeterminate` is a DOM property, not an attribute, so it is set on the element.
  useLayoutEffect(() => {
    input.current!.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);

  return (
    // An accessible name belongs on the input, so aria-label and aria-labelledby go there.
    <label data-test-wu-checkbox="" {...rest} ref={callerRef} className={classNames('wu-checkbox', lookup(SIZE_MAP, size), className)}>
      <input
        ref={input}
        type="checkbox"
        className="wu-checkbox-input"
        checked={checked}
        value={value}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-invalid={status === 'error' ? 'true' : undefined}
        data-wu-status={status ?? undefined}
        aria-describedby={describedBy}
        aria-required={required ? 'true' : undefined}
        data-test-wu-checkbox-input=""
        onChange={(event) => onChange?.(event.target.checked, event)}
      />
      {label ? (
        <span className="wu-checkbox-label" data-test-wu-checkbox-label="">
          {label}
        </span>
      ) : null}
    </label>
  );
}), { displayName: 'Checkbox' });
