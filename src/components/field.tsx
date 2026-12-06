'use client';

import { forwardRef, useCallback, useId, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { applyDescribedBy, applyRequired, applyStatus, messageIds, resolveStatus, type FieldStatus } from './-field-status';
import { POPOVER_AUTO } from './-popover-attribute';
import { assignRef } from './-use-native-change';
import { FieldMessage } from './field-message';

const NATIVE_CONTROLS = 'input, textarea, select';
const FALLBACK_CONTROLS = '[role="combobox"], [role="listbox"], button';
const LABELS = '.wu-field-label';
const TEXT_CONTROLS = ['INPUT', 'TEXTAREA'];
const VALUE_CONTROLS = ['INPUT', 'TEXTAREA', 'SELECT'];

export interface FieldApi {
  status: FieldStatus | null;
  invalid: boolean;
  valid: boolean;
  required: boolean;
  controlId: string;
  labelId: string;
  hintId: string;
  errorId: string;
  describedBy: string | undefined;
  placeholder: string | undefined;
}

export interface FieldProps extends Omit<ComponentProps<'div'>, 'children'> {
  label?: string;
  placeholder?: string;
  hint?: ReactNode;
  status?: 'error' | 'warning' | 'success' | (string & {}) | null;
  invalid?: boolean;
  valid?: boolean;
  required?: boolean;
  horizontal?: boolean;
  tooltip?: ReactNode;
  children?: ReactNode | ((field: FieldApi) => ReactNode);
}

function findControl(element: HTMLElement): HTMLElement | null {
  const native = element.querySelector<HTMLElement>(NATIVE_CONTROLS);
  if (native) {
    return native;
  }
  // The help button is a button inside the field but never the control.
  return Array.from(element.querySelectorAll<HTMLElement>(FALLBACK_CONTROLS)).find((candidate) => !candidate.classList.contains('wu-field-help')) ?? null;
}

function linkLabel(label: Element, control: HTMLElement, controlId: string) {
  if (VALUE_CONTROLS.includes(control.tagName)) {
    if (!control.id) {
      control.id = controlId;
    }
    if (!label.getAttribute('for')) {
      label.setAttribute('for', control.id);
    }
    return;
  }
  if (!control.getAttribute('aria-label') && !control.getAttribute('aria-labelledby')) {
    control.setAttribute('aria-labelledby', label.id);
  }
}

/**
 * @component Field
 * Wraps one control with its label and message, and wires them together.
 *
 * The control is the first native `input`, `textarea` or `select` inside, else the first
 * combobox, listbox or button. It receives, after every render: the label link (`for` and `id` for
 * a native control, `aria-labelledby` otherwise), `aria-invalid="true"` while the status is error,
 * `aria-describedby` (the active message id, then ids the caller already set),
 * `aria-required="true"` while `required` is set, and `data-wu-field-status`. A control given its
 * own `status`, `invalid` or `valid` keeps it. The wiring finds the control in the DOM, so any
 * control works, a plain `input` included. A client component: it writes the wiring in a layout
 * effect.
 *
 * Without `label`, `placeholder` becomes a floating label inside the control that rises on focus
 * or once there is a value, typed or set in code; the native placeholder is set to a single space.
 * The raised state is pure CSS: `:placeholder-shown` for an input or textarea, the checked option
 * for a select (the empty-value placeholder option counts as no value), and always raised for a
 * custom control. Put format guidance in `hint`, since a floating label leaves no room for an example.
 *
 * @renders wu-field, wu-field-label, wu-field-label-row, wu-field-help, wu-popover, wu-field-message
 * @arg label {string} - Static label above the control, kit `wu-field-label`
 * @arg placeholder {string} - Without `label`: floating label text inside the control, kit `floating`
 * @arg hint {string} - Message under the control: helper text, or the error while `status` is error. Passing the prop, even undefined, reserves the message line (kit `reserve-space`)
 * @arg status {error | warning | success} - Validation status written onto the control and the tone of `hint`; error sets `aria-invalid="true"`. Wins over `invalid` and `valid`; unknown values render no status
 * @arg invalid {boolean} [false] - Alias for `status="error"`
 * @arg valid {boolean} [false] - Alias for `status="success"`
 * @arg required {boolean} [false] - Sets `aria-required="true"` on the control; the kit draws the label asterisk from it
 * @arg horizontal {boolean} [false] - Kit `horizontal` modifier: label beside the control; ignored in floating mode
 * @arg tooltip {string} - Adds the kit `wu-field-help` button beside the label, opening this text in a native `wu-popover`; needs `label`
 * @block default - The control, as children; a function child receives the field: `status`, `invalid`, `valid`, `required`, `controlId`, `labelId`, `hintId`, `errorId`, `describedBy` and `placeholder` (a single space in floating mode, for a Select or Autocomplete)
 * @attribute ...rest - Lands on the `wu-field` element; `className` is appended to the kit classes
 * @example tsx
 *   <Field label="Email" status={errors.email ? 'error' : undefined} hint={errors.email || 'We never share it.'} required>
 *     <Input type="email" value={email} onInput={setEmail} />
 *   </Field>
 * @example tsx
 *   <Field placeholder="Building">
 *     {(field) => <Select options={buildings} placeholder={field.placeholder} />}
 *   </Field>
 * @since 1.0.0
 */
export const Field = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, FieldProps>(function Field(props, callerRef) {
  const { label, placeholder, hint, status: statusWord, invalid, valid, required, horizontal, tooltip, children, className, ...rest } = props;
  const uid = useId();
  const labelId = `wu-field-label-${uid}`;
  const floatLabelId = `wu-field-float-label-${uid}`;
  const controlId = `wu-field-control-${uid}`;
  const hintId = `wu-field-hint-${uid}`;
  const errorId = `wu-field-error-${uid}`;
  const helpId = `wu-field-help-${uid}`;

  const floating = !label && Boolean(placeholder);
  const status = resolveStatus({ status: statusWord, invalid, valid });
  const activeIds = messageIds({ hint }, status, hintId, errorId);
  const isRequired = Boolean(required);

  // React 18 does not know the `popoverTarget` prop and React 19 rejects `popovertarget`, so the ref sets it.
  const setHelpButton = useCallback(
    (button: HTMLButtonElement | null) => {
      button?.setAttribute('popovertarget', helpId);
    },
    [helpId],
  );

  const root = useRef<HTMLDivElement | null>(null);
  const setRoot = useCallback(
    (element: HTMLDivElement | null) => {
      root.current = element;
      assignRef(callerRef, element);
    },
    [callerRef],
  );

  // No dependency list: every render re-applies the wiring, as the Ember modifier re-runs on change.
  useLayoutEffect(() => {
    const element = root.current!;
    const control = findControl(element);
    if (!control) {
      return;
    }

    const labelElement = element.querySelector(LABELS);
    if (labelElement) {
      linkLabel(labelElement, control, controlId);
    }

    applyStatus(control, status);
    applyRequired(control, isRequired);
    applyDescribedBy(control, [hintId, errorId], activeIds);

    // The kit raises the floating label from `:placeholder-shown`, which needs a placeholder.
    if (floating && TEXT_CONTROLS.includes(control.tagName)) {
      control.setAttribute('placeholder', ' ');
    }
  });

  const api: FieldApi = {
    status,
    invalid: status === 'error',
    valid: status === 'success',
    required: isRequired,
    controlId,
    labelId: floating ? floatLabelId : labelId,
    hintId,
    errorId,
    describedBy: activeIds.join(' ') || undefined,
    placeholder: floating ? ' ' : undefined,
  };

  const classes = classNames(
    'wu-field',
    // Passed at all, even undefined, so a form keeps the line before its first message.
    'hint' in props && 'reserve-space',
    floating ? 'floating' : horizontal && 'horizontal',
    className,
  );

  let heading: ReactNode = null;
  if (floating) {
    heading = (
      <label className="wu-field-label" id={floatLabelId} data-test-wu-field-label="">
        {placeholder}
      </label>
    );
  } else if (label) {
    const labelNode = (
      <label className="wu-field-label" id={labelId} data-test-wu-field-label="">
        {label}
      </label>
    );
    heading = tooltip ? (
      <>
        {/* The help button sits outside the label, so the label text alone names the control. */}
        <div className="wu-field-label-row">
          {labelNode}
          <button
            type="button"
            className="wu-field-help"
            ref={setHelpButton}
            aria-label={`More information about ${label}`}
            data-test-wu-field-help=""
          />
        </div>
        <div className="wu-popover" id={helpId} {...POPOVER_AUTO} data-test-wu-field-help-popover="">
          {tooltip}
        </div>
      </>
    ) : (
      labelNode
    );
  }

  return (
    <div data-test-wu-field="" {...rest} ref={setRoot} className={classes}>
      {heading}
      {typeof children === 'function' ? children(api) : children}
      <FieldMessage hint={hint} status={status} hintId={hintId} errorId={errorId} />
    </div>
  );
}), { displayName: 'Field' });
