'use client';

import { forwardRef, useCallback, useId, useRef, type ComponentProps, type ForwardedRef, type ReactNode } from 'react';
import { lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { assignRef } from './-use-native-change';
import { useDialog } from './-use-dialog';
import { Text } from './text';

// md is the kit default width; xl folds into lg, the widest kit size.
const SIZE_CLASSES: Readonly<Record<string, string>> = Object.freeze({ sm: 'sm', lg: 'lg', xl: 'lg', full: 'full' });

export interface ModalProps extends Omit<ComponentProps<'dialog'>, 'open' | 'title' | 'children'> {
  open?: boolean;
  title?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full' | (string & {});
  animated?: boolean;
  showClose?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  bodyLabel?: string;
  onClose?: () => void;
  header?: ReactNode | ((titleId: string) => ReactNode);
  body?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

/**
 * @component Modal
 * Shows a modal dialog with a header, a body and an optional footer.
 *
 * Renders a native `dialog` opened with `showModal()` only while `open` is true; nothing is in the
 * DOM otherwise. The caller owns the open state: the close button, a backdrop click and Escape call
 * `onClose`, and the caller sets `open` to false. Focus is trapped inside and returns to the
 * trigger on close. Menus and tooltips opened inside the dialog render on its own `wu-layer`.
 *
 * @renders wu-modal, wu-modal-header, wu-modal-title, wu-modal-close, wu-modal-body, wu-modal-footer
 * @arg open {boolean} [false] - Renders the dialog and opens it while true
 * @arg title {string} - Header title in `wu-modal-title` (an `h2`) and the dialog's accessible name
 * @arg subtitle {string} - Muted line under the title; needs `title`
 * @arg size {sm | md | lg | xl | full} [md] - Kit width modifier; md adds no modifier, xl renders `lg`, unknown values render the default width
 * @arg animated {boolean} [true] - Kit `animated` modifier; pass false to open without motion
 * @arg showClose {boolean} [true] - Pass false to hide the header close button; only applies to the `title` header
 * @arg closeOnBackdrop {boolean} [true] - Pass false to ignore a click outside the dialog
 * @arg closeOnEsc {boolean} [true] - Pass false to ignore Escape
 * @arg bodyLabel {string} - Names a scrolling body with no focusable control: the body gets `role="region"`, `tabIndex={0}` and this `aria-label`, so keyboard users can focus and scroll it
 * @callback onClose () - Close requested by the close button, the backdrop or Escape; set `open` to false in response
 * @block header - Content of `wu-modal-header`; replaces the title, subtitle and close button; a function receives the title id to put on your heading
 * @block body - Content of `wu-modal-body`; wins over children
 * @block default - Body content as children when no `body` is given
 * @block footer - Action row in `wu-modal-footer`; rendered only when given
 * @attribute ...rest - Lands on the `dialog` element; `className` is appended to the kit classes
 * @state aria-labelledby - Set on the dialog to the title id when `title` or `header` is given
 * @example tsx
 *   <Modal
 *     open={open}
 *     title="Cancel lease?"
 *     subtitle="Unit 1204"
 *     onClose={close}
 *     body="The tenant is notified by email."
 *     footer={<Button variant="danger" text="Cancel lease" onClick={confirm} />}
 *   />
 * @example tsx
 *   <Modal open={open} title="Backdrop click ignored" closeOnBackdrop={false} onClose={close}>
 *     <Text text="Escape or the close button still close it." />
 *   </Modal>
 * @example tsx
 *   <Modal
 *     open={open}
 *     onClose={close}
 *     header={(titleId) => (
 *       <h2 id={titleId} className="wu-modal-title">Custom header</h2>
 *     )}
 *     body="The heading above carries the title id."
 *   />
 * @since 1.0.0
 */
export const Modal = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDialogElement, ModalProps>(function Modal({ open, ...props }, callerRef) {
  // The dialog renders only while open, so its effects run once per opening.
  return open ? <ModalDialog {...props} dialogRef={callerRef} /> : null;
}), { displayName: 'Modal' });

function ModalDialog({
  title,
  subtitle,
  size,
  animated,
  showClose,
  closeOnBackdrop,
  closeOnEsc,
  bodyLabel,
  onClose,
  header,
  body,
  footer,
  children,
  className,
  dialogRef,
  ...rest
}: Omit<ModalProps, 'open' | 'ref'> & { dialogRef: ForwardedRef<HTMLDialogElement> }) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const setRef = useCallback(
    (element: HTMLDialogElement | null) => {
      ref.current = element;
      assignRef(dialogRef, element);
    },
    [dialogRef],
  );
  const id = useId();
  const titleId = `wu-modal-title-${id}`;
  const close = () => onClose?.();
  const hasHeader = typeof header === 'function' || hasNode(header);

  useDialog(ref, true, { onClose: close, closeOnEsc, closeOnBackdrop: closeOnBackdrop !== false });

  return (
    <dialog
      ref={setRef}
      aria-labelledby={hasHeader || title ? titleId : undefined}
      data-test-wu-modal=""
      {...rest}
      className={classNames('wu-modal', lookup(SIZE_CLASSES, size), animated !== false && 'animated', className)}
    >
      {hasHeader ? (
        <header className="wu-modal-header">{typeof header === 'function' ? header(titleId) : header}</header>
      ) : title ? (
        <header className="wu-modal-header">
          <div className="flex col gap-1 min-w-0">
            <h2 id={titleId} className="wu-modal-title" data-test-wu-modal-title="">
              {title}
            </h2>
            {subtitle && <Text text={subtitle} size="sm" muted data-test-wu-modal-subtitle="" />}
          </div>
          {showClose !== false && (
            <button type="button" className="wu-modal-close" aria-label="Close" data-test-wu-modal-close="" onClick={close} />
          )}
        </header>
      ) : null}

      <div className="wu-modal-body" role={bodyLabel ? 'region' : undefined} tabIndex={bodyLabel ? 0 : undefined} aria-label={bodyLabel || undefined} data-test-wu-modal-body="">
        {hasNode(body) ? body : children}
      </div>

      {hasNode(footer) && (
        <footer className="wu-modal-footer" data-test-wu-modal-footer="">
          {footer}
        </footer>
      )}

      {/* Menus and tooltips opened inside the dialog render here; outside it they would be inert. */}
      <div className="wu-layer" />
    </dialog>
  );
}
