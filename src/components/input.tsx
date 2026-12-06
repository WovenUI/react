'use client';

import { forwardRef, type ComponentProps, type FormEvent, type ReactNode } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { resolveStatus } from './-field-status';
import { useNativeChange } from './-use-native-change';
import { InputControl } from './input-control';

const LTR_TYPES = ['tel', 'number', 'email', 'url'];

type NativeProps = Omit<ComponentProps<'input'>, 'size' | 'value' | 'onInput' | 'onChange' | 'children'>;

export interface InputProps extends NativeProps {
  value?: string | number;
  type?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  placeholder?: string;
  inputmode?: ComponentProps<'input'>['inputMode'];
  disabled?: boolean;
  readonly?: boolean;
  maxlength?: number;
  autocomplete?: string;
  status?: 'error' | 'warning' | 'success' | (string & {});
  invalid?: boolean;
  valid?: boolean;
  clearable?: boolean;
  prefixIcon?: ReactNode;
  suffixIcon?: ReactNode;
  onInput?: (value: string, event?: FormEvent<HTMLInputElement>) => void;
  onChange?: (value: string, event: Event) => void;
  onClear?: () => void;
}

/**
 * @component Input
 * Single-line text input, with optional prefix, suffix and clear button.
 *
 * Controlled: pass `value` and update it from `onInput`; without `value` the input keeps its own
 * text. With `prefixIcon`, `suffixIcon` or `clearable` the input sits inside a `wu-input-affix`
 * wrapper, which then carries the size; otherwise the size goes on the input. The one `input`
 * element is the same in both layouts, so rest props always reach the input, never the wrapper.
 * The types `tel`, `number`, `email` and `url` are pinned to `dir="ltr"` so they read correctly on
 * a right to left page. A client component: it owns the input, change and clear handlers.
 *
 * `inputmode` picks the on-screen keyboard: phones use `type="tel"` with `inputmode="tel"`;
 * codes, OTPs, check and postal numbers use `type="text"` with `inputmode="numeric"` (and
 * `pattern="[0-9]*"`); money and quantities keep `type="number"`.
 *
 * @renders wu-input, wu-input-affix, wu-input-prefix, wu-input-suffix, wu-input-clear
 * @arg value {string | number} - Current value; omit for an uncontrolled input
 * @arg type {string} [text] - Native input type
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg`, on the affix wrapper when there is one; xs renders sm and xl renders lg
 * @arg placeholder {string} - Native placeholder
 * @arg inputmode {string} - Native `inputmode`: tel for phones, numeric for codes and postal numbers
 * @arg disabled {boolean} [false] - Native `disabled`; hides the clear button
 * @arg readonly {boolean} [false] - Native `readonly`; hides the clear button
 * @arg maxlength {number} - Native `maxlength`
 * @arg autocomplete {string} [off] - Native `autocomplete` token
 * @arg status {error | warning | success} - Sets `data-wu-status`; error also sets `aria-invalid="true"`, the only state the kit styles. Wins over `invalid` and `valid`
 * @arg invalid {boolean} [false] - Alias for `status="error"`
 * @arg valid {boolean} [false] - Alias for `status="success"`; ignored when `invalid` is set
 * @arg clearable {boolean} [false] - Shows the `wu-input-clear` button while there is a value and the input is neither disabled nor read only; clearing moves focus to the input
 * @arg prefixIcon {string} - Text or glyph in `wu-input-prefix`, `aria-hidden`
 * @arg suffixIcon {string} - Text or glyph in `wu-input-suffix`, `aria-hidden`; replaced by the clear button while it shows
 * @callback onInput (value, event) - Every input event, with the string value first; the clear button calls it with an empty string and no event
 * @callback onChange (value, event) - Native change event, on blur or Enter, with the string value first
 * @callback onClear () - Clear button pressed, after `onInput` with an empty string
 * @attribute ...rest - Lands on the `input`, also inside the affix wrapper; `className` is appended to the kit classes
 * @state aria-invalid - `true` on the input while the status is error
 * @state data-wu-status - The resolved status on the input
 * @state dir - `ltr` on the input for tel, number, email and url types
 * @example tsx
 *   <Input value={name} placeholder="Property name" onInput={setName} />
 * @example tsx
 *   <Input value={query} prefixIcon="⌕" clearable onInput={setQuery} />
 * @example tsx
 *   <Input type="tel" inputmode="tel" value={phone} onInput={setPhone} />
 * @example tsx
 *   <Input invalid size="sm" value="-100" onInput={setAmount} />
 * @since 1.0.0
 */
export const Input = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLInputElement, InputProps>(function Input({
  value,
  type,
  size,
  placeholder,
  inputmode,
  disabled,
  readonly,
  maxlength,
  autocomplete,
  status: statusWord,
  invalid,
  valid,
  clearable,
  prefixIcon,
  suffixIcon,
  onInput,
  onChange,
  onClear,
  className,
  ...rest
}, callerRef) {
  const sizeClass = lookup(SIZE_MAP, size);
  const status = resolveStatus({ status: statusWord, invalid, valid });
  const inputType = type || 'text';
  const hasAffix = Boolean(prefixIcon || suffixIcon || clearable);
  const hasValue = value !== undefined && value !== null && value !== '';
  // No hover gate: that would keep the button out of tab order for keyboard and touch users.
  const showClear = Boolean(clearable && !disabled && !readonly && hasValue);

  const { node, ref } = useNativeChange<HTMLInputElement>((event) => {
    onChange?.((event.target as HTMLInputElement).value, event);
  }, callerRef);

  const handleInput = (event: FormEvent<HTMLInputElement>) => {
    onInput?.(event.currentTarget.value, event);
  };

  // The button leaves with the value, so focus moves to the input first instead of dropping to the body.
  const handleClear = () => {
    node.current?.focus();
    onInput?.('');
    onClear?.();
  };

  const control = (
    <InputControl
      type={inputType}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      readonly={readonly}
      maxlength={maxlength}
      autocomplete={autocomplete}
      inputmode={inputmode}
      invalid={status === 'error'}
      status={status}
      dir={LTR_TYPES.includes(inputType) ? 'ltr' : undefined}
      onInput={handleInput}
      inputRef={ref}
      {...rest}
      className={classNames('wu-input', !hasAffix && sizeClass, className)}
    />
  );

  if (!hasAffix) {
    return control;
  }

  return (
    // Sizes go on the affix wrapper when there is one, as the CSS kit expects.
    <div className={classNames('wu-input-affix', sizeClass)} data-test-wu-input-affix="">
      {prefixIcon ? (
        <span className="wu-input-prefix" aria-hidden="true">
          {prefixIcon}
        </span>
      ) : null}
      {control}
      {showClear ? (
        <button type="button" className="wu-input-clear" aria-label="Clear input" data-test-wu-input-clear="" onClick={handleClear} />
      ) : suffixIcon ? (
        <span className="wu-input-suffix" aria-hidden="true">
          {suffixIcon}
        </span>
      ) : null}
    </div>
  );
}), { displayName: 'Input' });
