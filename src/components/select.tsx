'use client';

import { forwardRef, type ChangeEvent, type ComponentProps } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { resolveStatus } from './-field-status';

export type SelectOption = string | number | { value: string | number; label: string };

type NativeProps = Omit<ComponentProps<'select'>, 'value' | 'defaultValue' | 'onChange' | 'children' | 'size'>;

export interface SelectProps extends NativeProps {
  options?: readonly SelectOption[];
  value?: string | number;
  placeholder?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  disabled?: boolean;
  status?: 'error' | 'warning' | 'success' | (string & {});
  invalid?: boolean;
  valid?: boolean;
  onChange?: (value: string, event: ChangeEvent<HTMLSelectElement>) => void;
}

/**
 * @component Select
 * A native select built from a list of options.
 *
 * Options are strings, or objects with `value` and `label`. An option is selected when its value
 * strictly equals `value`. `onChange` receives the native value, which is always a string.
 * Controlled when `value` is passed; without it the select keeps the user's pick. A client
 * component: it owns the change handler.
 *
 * @renders wu-select
 * @arg options {array} [[]] - Strings, or objects with `value` and `label`
 * @arg value {string | number} - Selected option value, compared with `===`
 * @arg placeholder {string} - Renders a disabled first option, selected while no option matches `value`
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg`; xs renders `sm`, xl renders `lg`
 * @arg disabled {boolean} [false] - Native disabled
 * @arg status {error | warning | success} - Written as `data-wu-status`; error also sets `aria-invalid`; wins over `invalid` and `valid`
 * @arg invalid {boolean} [false] - Alias of `status="error"`
 * @arg valid {boolean} [false] - Alias of `status="success"`
 * @callback onChange (value, event) - Selection changed; the value is the option value as a string
 * @attribute ...rest - Lands on the `select` element; `className` is appended to the kit classes
 * @state aria-invalid - `true` while the status is error
 * @state data-wu-status - The resolved status
 * @example tsx
 *   <Select value={region} options={regions} onChange={setRegion} />
 * @example tsx
 *   <Select size="sm" options={types} placeholder="Choose a property type" />
 * @since 1.0.0
 */
export const Select = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLSelectElement, SelectProps>(function Select({
  options,
  value,
  placeholder,
  size,
  disabled,
  status: statusWord,
  invalid,
  valid,
  onChange,
  className,
  ...rest
}, callerRef) {
  const status = resolveStatus({ status: statusWord, invalid, valid });
  const items = (options || []).map((option) => {
    const isObject = option !== null && typeof option === 'object';
    const optionValue = isObject ? option.value : option;
    const label = isObject ? option.label : option;
    return { value: optionValue, label, selected: optionValue === value };
  });
  const match = items.find((item) => item.selected);
  // React selects through the select's value, never `selected` on an option. A missing match
  // selects the placeholder (value ""), or the first enabled option without one.
  const selected = match ? String(match.value) : '';
  const valueProps = value === undefined ? { defaultValue: selected } : { value: selected };

  return (
    <select
      disabled={disabled}
      aria-invalid={status === 'error' ? 'true' : undefined}
      data-wu-status={status ?? undefined}
      data-test-wu-select=""
      onChange={(event) => onChange?.(event.target.value, event)}
      {...valueProps}
      {...rest}
      ref={callerRef}
      className={classNames('wu-select', lookup(SIZE_MAP, size), className)}
    >
      {placeholder ? (
        <option value="" disabled>
          {placeholder}
        </option>
      ) : null}
      {items.map((item, index) => (
        <option key={`${index}-${String(item.value)}`} value={item.value} data-test-wu-select-option="">
          {item.label}
        </option>
      ))}
    </select>
  );
}), { displayName: 'Select' });
