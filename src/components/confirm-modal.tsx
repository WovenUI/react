'use client';

import { forwardRef, useCallback, useId, useRef, type ComponentProps, type ForwardedRef, type ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { assignRef } from './-use-native-change';
import { useDialog } from './-use-dialog';
import { Button } from './button';

export interface ConfirmModalProps extends Omit<ComponentProps<'dialog'>, 'open' | 'title' | 'children'> {
  open?: boolean;
  title?: string;
  subtitle?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  confirmingText?: string;
  confirmVariant?: string;
  showCancel?: boolean;
  isConfirming?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  animated?: boolean;
  onConfirm?: () => void;
  onClose?: () => void;
  actions?: ReactNode;
  children?: ReactNode;
}

/**
 * @component ConfirmModal
 * Asks the user to confirm or cancel one action in a native modal `dialog`.
 *
 * Renders only while `open` is true, as a modal `dialog` with `role="alertdialog"`, labeled by
 * the title and described by the message. While `isConfirming` is set the confirm button shows
 * a spinner, both buttons disable, and Escape, a click outside and cancel are all ignored, so a
 * pending request never resolves against a closed dialog. The dialog holds its own `wu-layer`,
 * so menus and tooltips opened inside it stay interactive. For a promise based flow without
 * markup, use `useDialogs` through `DialogHost`.
 *
 * @renders wu-modal, wu-confirm-modal, wu-confirm-modal-title, wu-confirm-modal-subject, wu-confirm-modal-message, wu-confirm-modal-actions
 * @arg open {boolean} [false] - Renders the dialog while true
 * @arg title {string} - Dialog title in `wu-confirm-modal-title` (`h2`); also the accessible name
 * @arg subtitle {string} - Subject line under the title, naming the object the action applies to
 * @arg message {string} - Muted body text; also the accessible description; children render after it
 * @arg confirmText {string} [Confirm] - Confirm button label
 * @arg cancelText {string} [I changed my mind] - Cancel button label
 * @arg confirmingText {string} - Confirm label while `isConfirming`; defaults to `confirmText`
 * @arg confirmVariant {string} [brand] - `Button` variant of the confirm button; `danger` also adds the kit `danger` modifier to the dialog
 * @arg showCancel {boolean} [true] - Set false for an alert with a single button
 * @arg isConfirming {boolean} [false] - Pending state: spinner on confirm, both buttons disabled, every dismiss path blocked
 * @arg closeOnBackdrop {boolean} [true] - Set false to ignore clicks outside the dialog
 * @arg closeOnEsc {boolean} [true] - Set false to ignore Escape
 * @arg animated {boolean} [true] - Kit `animated` modifier: fade and scale in when the user allows motion
 * @callback onConfirm () - Confirm pressed; ignored while confirming
 * @callback onClose () - Cancel, a click outside or Escape; ignored while confirming
 * @block default - Extra body content after the message, as children
 * @block actions - Replaces the cancel and confirm buttons inside `wu-confirm-modal-actions`
 * @attribute ...rest - Lands on the `dialog` element; `className` is appended to the kit classes
 * @state aria-labelledby - Points at the title while `title` is set
 * @state aria-describedby - Points at the message while `message` is set
 * @example tsx
 *   <ConfirmModal
 *     open={confirmOpen}
 *     title="Publish listing?"
 *     message="Unit 1204 will become visible on all connected portals."
 *     confirmText="Publish"
 *     onClose={close}
 *     onConfirm={publish}
 *   />
 * @example tsx
 *   <ConfirmModal
 *     open={deleteOpen}
 *     title="Delete vendor"
 *     message="This cannot be undone."
 *     confirmText="Delete"
 *     confirmVariant="danger"
 *     isConfirming={deleting}
 *     confirmingText="Deleting..."
 *     onClose={close}
 *     onConfirm={remove}
 *   />
 * @example tsx
 *   <ConfirmModal open={alertOpen} title="Export ready" confirmText="OK" showCancel={false} onClose={close} onConfirm={close} />
 * @since 1.0.0
 */
export const ConfirmModal = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDialogElement, ConfirmModalProps>(function ConfirmModal({ open, ...props }, callerRef) {
  // The dialog renders only while open, so its effects run once per opening.
  return open ? <ConfirmModalDialog {...props} dialogRef={callerRef} /> : null;
}), { displayName: 'ConfirmModal' });

function ConfirmModalDialog({
  title,
  subtitle,
  message,
  confirmText = 'Confirm',
  cancelText = 'I changed my mind',
  confirmingText,
  confirmVariant = 'brand',
  showCancel,
  isConfirming,
  closeOnBackdrop,
  closeOnEsc,
  animated,
  onConfirm,
  onClose,
  actions,
  children,
  className,
  dialogRef,
  ...rest
}: Omit<ConfirmModalProps, 'open' | 'ref'> & { dialogRef: ForwardedRef<HTMLDialogElement> }) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const setRef = useCallback(
    (element: HTMLDialogElement | null) => {
      ref.current = element;
      assignRef(dialogRef, element);
    },
    [dialogRef],
  );
  const id = useId();
  const titleId = `wu-confirm-title-${id}`;
  const messageId = `wu-confirm-message-${id}`;
  const confirming = Boolean(isConfirming);

  // While confirming the buttons are disabled and the dialog options below block every dismiss.
  const close = () => onClose?.();
  const confirm = () => onConfirm?.();

  // Dismissing mid-confirm would resolve the caller's request against a gone dialog.
  useDialog(ref, true, {
    onClose: close,
    closeOnEsc: !confirming && closeOnEsc !== false,
    closeOnBackdrop: !confirming && closeOnBackdrop !== false,
  });

  return (
    <dialog
      ref={setRef}
      role="alertdialog"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={message ? messageId : undefined}
      data-test-wu-modal=""
      data-test-wu-confirm-modal=""
      {...rest}
      className={classNames('wu-modal wu-confirm-modal', confirmVariant === 'danger' && 'danger', animated !== false && 'animated', className)}
    >
      {title && (
        <h2 id={titleId} className="wu-confirm-modal-title" data-test-wu-modal-title="">
          {title}
        </h2>
      )}
      {subtitle && (
        <p className="wu-confirm-modal-subject" data-test-wu-confirm-modal-subject="">
          {subtitle}
        </p>
      )}
      {message && (
        <p id={messageId} className="wu-confirm-modal-message" data-test-wu-confirm-modal-message="">
          {message}
        </p>
      )}
      {children}

      <div className="wu-confirm-modal-actions">
        {hasNode(actions) ? (
          actions
        ) : (
          <>
            {showCancel !== false && (
              <Button variant="subtle" text={cancelText} disabled={confirming} data-test-wu-confirm-modal-cancel="" onClick={close} />
            )}
            {/* loading already implies disabled. */}
            <Button
              variant={confirmVariant}
              text={confirming ? (confirmingText ?? confirmText) : confirmText}
              loading={confirming}
              data-test-wu-confirm-modal-confirm=""
              onClick={confirm}
            />
          </>
        )}
      </div>

      {/* Menus and tooltips opened inside the dialog render here; outside it they would be inert. */}
      <div className="wu-layer" />
    </dialog>
  );
}
