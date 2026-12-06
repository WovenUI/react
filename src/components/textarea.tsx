'use client';

import { forwardRef, type CSSProperties, type ComponentProps, type FormEvent } from 'react';
import { classNames } from '../utils/-class-names';
import { resolveStatus } from './-field-status';
import { useNativeChange } from './-use-native-change';

const RESIZE = ['none', 'both', 'horizontal', 'vertical'];

type NativeProps = Omit<ComponentProps<'textarea'>, 'value' | 'onInput' | 'onChange' | 'children'>;

export interface TextareaProps extends NativeProps {
  value?: string;
  rows?: number;
  resize?: 'none' | 'both' | 'horizontal' | 'vertical' | (string & {});
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
  maxlength?: number;
  status?: 'error' | 'warning' | 'success' | (string & {});
  invalid?: boolean;
  valid?: boolean;
  // The CSS kit textarea has no sizes, so `size` is accepted and ignored.
  size?: string;
  onInput?: (value: string, event: FormEvent<HTMLTextAreaElement>) => void;
  onChange?: (value: string, event: Event) => void;
}

/**
 * @component Textarea
 * Multi-line text control with a validation status.
 *
 * Renders the kit `wu-textarea`, three rows by default. Controlled: pass `value` and update it from
 * `onInput`; without `value` the textarea keeps its own text. The kit textarea has no sizes, so a
 * `size` prop is accepted and ignored, as in the Ember kit. A status writes `data-wu-status`; error
 * also sets `aria-invalid`, the state the kit styles. A client component: it owns the input and
 * change handlers.
 *
 * @renders wu-textarea
 * @arg value {string} - Current value; update it from `onInput`
 * @arg rows {number} [3] - Visible rows
 * @arg resize {none | both | horizontal | vertical} - Inline CSS `resize`; unknown values leave the kit default
 * @arg placeholder {string} - Native placeholder
 * @arg disabled {boolean} [false] - Native `disabled`
 * @arg readonly {boolean} [false] - Native `readonly`
 * @arg maxlength {number} - Native `maxlength`
 * @arg status {error | warning | success} - Writes `data-wu-status`; error also sets `aria-invalid`; wins over `invalid` and `valid`
 * @arg invalid {boolean} [false] - Alias of `status="error"`
 * @arg valid {boolean} [false] - Alias of `status="success"`
 * @callback onInput (value, event) - Every input event, with the string value first
 * @callback onChange (value, event) - Native change event, with the string value first
 * @attribute ...rest - Lands on the `textarea`, after its own attributes, so a caller attribute wins; `className` is appended to the kit class
 * @state data-wu-status - The resolved status: error, warning or success
 * @state aria-invalid - "true" while the status is error
 * @example tsx
 *   <Textarea value={notes} rows={4} placeholder="Unit notes" onInput={setNotes} />
 * @example tsx
 *   <Textarea invalid value="Too long for this field" rows={2} onInput={setNotes} />
 * @example tsx
 *   <Textarea maxlength={80} rows={2} placeholder="Max 80 characters" />
 * @since 1.0.0
 */
export const Textarea = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({
  value,
  rows,
  resize,
  placeholder,
  disabled,
  readonly,
  maxlength,
  status: statusWord,
  invalid,
  valid,
  size: _size,
  onInput,
  onChange,
  className,
  ...rest
}, callerRef) {
  const status = resolveStatus({ status: statusWord, invalid, valid });
  const { ref } = useNativeChange<HTMLTextAreaElement>((event) => {
    onChange?.((event.target as HTMLTextAreaElement).value, event);
  }, callerRef);

  return (
    <textarea
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readonly}
      maxLength={maxlength}
      rows={rows || 3}
      style={typeof resize === 'string' && RESIZE.includes(resize) ? { resize: resize as CSSProperties['resize'] } : undefined}
      aria-invalid={status === 'error' ? 'true' : undefined}
      data-wu-status={status ?? undefined}
      data-test-wu-textarea=""
      onInput={(event) => onInput?.(event.currentTarget.value, event)}
      {...rest}
      ref={ref}
      className={classNames('wu-textarea', className)}
    />
  );
}), { displayName: 'Textarea' });
