'use client';

import { forwardRef, useCallback, useId, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { applyNativeRequired, applyRequired, applyStatus, messageIds, resolveStatus, type FieldStatus } from './-field-status';
import { assignRef } from './-use-native-change';
import { FieldMessage } from './field-message';

const CONTROLS = 'input, select, textarea, [role="combobox"]';

export interface FieldGroupApi {
  status: FieldStatus | null;
  invalid: boolean;
  valid: boolean;
  hintId: string;
  errorId: string;
  describedBy: string | undefined;
}

export interface FieldGroupProps extends Omit<ComponentProps<'fieldset'>, 'children'> {
  label?: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  status?: 'error' | 'warning' | 'success' | (string & {}) | null;
  invalid?: boolean;
  valid?: boolean;
  children?: ReactNode | ((group: FieldGroupApi) => ReactNode);
}

/**
 * @component FieldGroup
 * Groups related controls, usually checkboxes or radios, under one legend with one message.
 *
 * Renders a `fieldset` with a `legend`. Status reaches every child the way `Field` reaches its one
 * control: the group writes `aria-invalid` and `data-wu-field-status` onto each native `input`,
 * `select`, `textarea` or combobox inside it, and the control styles read those attributes. A child
 * given its own `status`, `invalid` or `valid` keeps it. The message id goes on the fieldset's
 * `aria-describedby`, so the message is read when focus enters the group. The status is applied
 * again after every render of the group. The message renders through `FieldMessage`. A client
 * component: it writes the status in a layout effect.
 *
 * @renders wu-field-group, wu-field-group-legend, wu-field-message
 * @arg label {string} - Legend text in `wu-field-group-legend`
 * @arg required {boolean} [false] - Sets `required` on each radio and `aria-required="true"` on other controls directly in the group; the kit draws the legend asterisk from it
 * @arg hint {string} - Message for the set: helper text, or the error while `status` is error
 * @arg status {error | warning | success} - Written onto every control inside and the tone of `hint`; wins over `invalid` and `valid`; unknown values render no status
 * @arg invalid {boolean} [false] - Alias for `status="error"`
 * @arg valid {boolean} [false] - Alias for `status="success"`
 * @block default - The controls, as children; a function child receives the group: `status`, `invalid`, `valid`, `hintId`, `errorId` and `describedBy`
 * @attribute ...rest - Lands on the `fieldset`; `className` is appended to the kit class
 * @state aria-describedby - The message id on the `fieldset`: the error id while the status is error, else the hint id
 * @state aria-invalid - `true` on each control without its own status while the status is error
 * @state data-wu-field-status - The resolved status on each control without its own status
 * @example tsx
 *   <FieldGroup label="Payment method" required status="error" hint="Choose how the tenant pays">
 *     <div className="wu-check-group">
 *       <Radio name="pay" value="check" label="Check" />
 *       <Radio name="pay" value="transfer" label="Bank transfer" />
 *     </div>
 *   </FieldGroup>
 * @example tsx
 *   <FieldGroup label="Amenities" hint="Pick all that apply.">
 *     <Checkbox label="Parking" checked={parking} onChange={setParking} />
 *     <Checkbox label="Pool" checked={pool} onChange={setPool} />
 *   </FieldGroup>
 * @since 1.0.0
 */
export const FieldGroup = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLFieldSetElement, FieldGroupProps>(function FieldGroup({
  label,
  required,
  hint,
  status: statusWord,
  invalid,
  valid,
  children,
  className,
  ...rest
}, callerRef) {
  const uid = useId();
  const hintId = `wu-field-group-hint-${uid}`;
  const errorId = `wu-field-group-error-${uid}`;
  const status = resolveStatus({ status: statusWord, invalid, valid });
  const describedBy = messageIds({ hint }, status, hintId, errorId).join(' ') || undefined;
  const isRequired = Boolean(required);

  const root = useRef<HTMLFieldSetElement | null>(null);
  const setRoot = useCallback(
    (element: HTMLFieldSetElement | null) => {
      root.current = element;
      assignRef(callerRef, element);
    },
    [callerRef],
  );

  useLayoutEffect(() => {
    const element = root.current!;
    element.querySelectorAll<HTMLElement>(CONTROLS).forEach((control) => {
      applyStatus(control, status);
      // A control in a nested field or group takes that wrapper's own marker.
      if (control.closest('.wu-field, .wu-field-group') !== element) {
        return;
      }
      // aria-required is not allowed on a radio; native required marks the radio set.
      if ((control as HTMLInputElement).type === 'radio') {
        applyNativeRequired(control as HTMLInputElement, isRequired);
      } else {
        applyRequired(control, isRequired);
      }
    });
  });

  const api: FieldGroupApi = {
    status,
    invalid: status === 'error',
    valid: status === 'success',
    hintId,
    errorId,
    describedBy,
  };

  return (
    <fieldset aria-describedby={describedBy} data-test-wu-field-group="" {...rest} ref={setRoot} className={classNames('wu-field-group', className)}>
      {label ? (
        <legend className="wu-field-group-legend" data-test-wu-field-group-legend="">
          {label}
        </legend>
      ) : null}
      {typeof children === 'function' ? children(api) : children}
      <FieldMessage hint={hint} status={status} hintId={hintId} errorId={errorId} />
    </fieldset>
  );
}), { displayName: 'FieldGroup' });
