'use client';

import type { ComponentProps, FormEvent, Ref } from 'react';

type NativeProps = Omit<ComponentProps<'input'>, 'size' | 'value' | 'onInput' | 'onChange' | 'children' | 'ref'>;

export interface InputControlProps extends NativeProps {
  value?: string | number;
  readonly?: boolean;
  maxlength?: number;
  autocomplete?: string;
  inputmode?: ComponentProps<'input'>['inputMode'];
  invalid: boolean;
  status: string | null;
  dir?: string;
  onInput: (event: FormEvent<HTMLInputElement>) => void;
  inputRef: Ref<HTMLInputElement>;
}

// The one input Input renders, bare or inside its affix wrapper.
export function InputControl({
  type,
  className,
  value,
  placeholder,
  disabled,
  readonly,
  maxlength,
  autocomplete,
  inputmode,
  invalid,
  status,
  dir,
  onInput,
  inputRef,
  ...rest
}: InputControlProps) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readonly}
      maxLength={maxlength}
      autoComplete={autocomplete || 'off'}
      inputMode={inputmode}
      aria-invalid={invalid ? 'true' : undefined}
      data-wu-status={status ?? undefined}
      dir={dir}
      data-test-wu-input=""
      onInput={onInput}
      {...rest}
      ref={inputRef}
      className={className}
    />
  );
}
