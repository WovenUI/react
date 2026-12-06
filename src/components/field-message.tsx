import type { ReactNode } from 'react';
import { lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';

// The CSS kit has no warning message, so warning takes `info`.
const TONES: Readonly<Record<string, string>> = Object.freeze({
  error: 'error',
  warning: 'info',
  success: 'success',
});

export interface FieldMessageProps {
  hint?: ReactNode;
  status?: 'error' | 'warning' | 'success' | (string & {}) | null;
  hintId?: string;
  errorId?: string;
}

/**
 * @component FieldMessage
 * Renders the message line shared by `Field` and `FieldGroup`.
 *
 * Renders one `p` as a direct child of the wrapper, so the kit `reserve-space` field reserves its
 * line, and the id of the message joins the wrapper's `aria-describedby`. `status` sets the tone:
 * error gives the kit `error` message with `errorId`, any other status keeps `hintId`. The kit has
 * no warning message, so warning takes `info`. Renders nothing without `hint`, and takes no
 * attributes. A server component: it has no state and no effects.
 *
 * @renders wu-field-message
 * @arg hint {string} - Message text: a hint, or the error while `status` is error
 * @arg status {error | warning | success} - Tone: kit `error`, `info` for warning, `success`; unknown values leave the hint untoned
 * @arg hintId {string} - Id of the message while the status is not error, listed by the parent in `aria-describedby`
 * @arg errorId {string} - Id of the message while the status is error, listed by the parent in `aria-describedby`
 * @example tsx
 *   <FieldMessage hint={hint} status={status} hintId={hintId} errorId={errorId} />
 * @example tsx
 *   <FieldMessage hint="Saved." status="success" hintId="rent-hint" />
 * @since 1.0.0
 */
export function FieldMessage({ hint, status, hintId, errorId }: FieldMessageProps) {
  if (!hint) {
    return null;
  }
  if (status === 'error') {
    return (
      <p className="wu-field-message error" id={errorId} data-test-wu-field-error="">
        {hint}
      </p>
    );
  }
  return (
    <p className={classNames('wu-field-message', lookup(TONES, status))} id={hintId} data-test-wu-field-hint="">
      {hint}
    </p>
  );
}
