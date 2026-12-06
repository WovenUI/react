'use client';

import { forwardRef, type ChangeEvent, type ComponentProps, type ReactNode } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { resolveStatus } from './-field-status';

type NativeProps = Omit<ComponentProps<'label'>, 'onChange' | 'children'>;

export interface RadioProps extends NativeProps {
  name?: string;
  value?: string;
  checked?: boolean;
  label?: string;
  disabled?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  status?: 'error' | 'warning' | 'success' | (string & {});
  invalid?: boolean;
  valid?: boolean;
  describedBy?: string;
  onChange?: (value: string | undefined, event: ChangeEvent<HTMLInputElement>) => void;
  children?: ReactNode;
}

/**
 * @component Radio
 * One native radio with its label; a set shares a name.
 *
 * The radio is controlled: derive `checked` from the group value and update it from `onChange`,
 * which fires only when this radio becomes checked. Without `checked` the browser keeps the state.
 * The invalid state of a set belongs to the group: `FieldGroup` writes `aria-invalid`; `status`
 * marks this input only. A client component: it owns the change handler.
 *
 * @renders wu-radio, wu-radio-input, wu-radio-label
 * @arg name {string} - Native name shared by every radio in the set
 * @arg value {string} - Native value, reported to `onChange`
 * @arg checked {boolean} - Checked state
 * @arg label {string} - Label in `wu-radio-label` when no children are given
 * @arg disabled {boolean} [false] - Native disabled; the kit dims the control and label
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg`; xs renders `sm`, xl renders `lg`
 * @arg status {error | warning | success} - Written as `data-wu-status` on this input only; no `aria-invalid`
 * @arg invalid {boolean} [false] - Alias of `status="error"`
 * @arg valid {boolean} [false] - Alias of `status="success"`
 * @arg describedBy {string} - `aria-describedby` on the input, for a message outside a field
 * @callback onChange (value, event) - Called with this radio's `value` when it becomes checked
 * @block default - Label content in `wu-radio-label`, as children; wins over `label`
 * @attribute ...rest - Lands on the `label` element that wraps the input; `className` is appended to the kit classes
 * @state data-wu-status - The resolved status on the input
 * @example tsx
 *   <Radio name="status" value="rented" label="Rented" checked={status === 'rented'} onChange={setStatus} />
 * @example tsx
 *   <Radio name="type" value="villa" checked={type === 'villa'} onChange={setType}>Villa</Radio>
 * @example tsx
 *   <Radio name="locked" disabled label="Disabled" />
 * @since 1.0.0
 */
export const Radio = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLLabelElement, RadioProps>(function Radio({
  name,
  value,
  checked,
  label,
  disabled,
  size,
  status: statusWord,
  invalid,
  valid,
  describedBy,
  onChange,
  children,
  className,
  ...rest
}, callerRef) {
  // Invalid state belongs to the group (ARIA): FieldGroup writes aria-invalid; `status` only marks this input.
  const status = resolveStatus({ status: statusWord, invalid, valid });
  const content = hasNode(children) ? children : label;

  return (
    <label data-test-wu-radio="" {...rest} ref={callerRef} className={classNames('wu-radio', lookup(SIZE_MAP, size), className)}>
      <input
        type="radio"
        className="wu-radio-input"
        checked={checked}
        value={value}
        name={name}
        disabled={disabled}
        data-wu-status={status ?? undefined}
        aria-describedby={describedBy}
        data-test-wu-radio-input=""
        // A radio only reports a change when it becomes checked.
        onChange={(event) => onChange?.(value, event)}
      />
      {hasNode(content) && content !== '' ? (
        <span className="wu-radio-label" data-test-wu-radio-label="">
          {content}
        </span>
      ) : null}
    </label>
  );
}), { displayName: 'Radio' });
