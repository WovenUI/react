'use client';

import { forwardRef, useCallback, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { assignRef } from './-use-native-change';
import { useDialog } from './-use-dialog';
import { useDialogTransition } from './-use-dialog-transition';

// Kit docks: inline end (default), inline start, bottom; top maps to bottom.
const PLACEMENT_CLASSES: Readonly<Record<string, string>> = Object.freeze({ start: 'inline-start', bottom: 'bottom', top: 'bottom' });
// No size means the wide kit drawer; md is the kit default width.
const SIZE_CLASSES: Readonly<Record<string, string>> = Object.freeze({ sm: 'sm', md: '', lg: 'lg' });

export interface DrawerProps extends Omit<ComponentProps<'dialog'>, 'open' | 'title' | 'children'> {
  open?: boolean;
  title?: string;
  placement?: 'start' | 'end' | 'bottom' | 'top' | (string & {});
  size?: 'sm' | 'md' | 'lg' | (string & {});
  animated?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  bodyLabel?: string;
  onClose?: () => void;
  onClosed?: () => void;
  header?: ReactNode | ((titleId: string) => ReactNode);
  body?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

/**
 * @component Drawer
 * Slides a modal panel in from an edge of the screen for filters, edit forms and previews.
 *
 * Renders a native `dialog` opened with `showModal()`, so focus is trapped, the page behind is
 * inert and body scroll is locked. The caller owns the open state: the close button, the backdrop
 * and Escape call `onClose`, and the caller sets `open` to false. The drawer stays mounted
 * through its leave transition, then calls `onClosed`. Menus and tooltips opened inside it render
 * into its own `wu-layer` element (a kit class from `styles/layer.scss`), since content outside a
 * modal dialog is inert.
 *
 * @renders wu-drawer, wu-drawer-header, wu-drawer-title, wu-drawer-close, wu-drawer-body, wu-drawer-footer
 * @arg open {boolean} [false] - Open flag; the drawer stays mounted through its leave transition after this turns false
 * @arg title {string} - Header title (`h2`) and the accessible name of the dialog; also renders the close button
 * @arg placement {start | end | bottom | top} [end] - Edge the drawer docks to: start adds kit `inline-start`, bottom adds kit `bottom`, top renders bottom, end and unknown values add no modifier. Logical, so start is the right edge under `dir="rtl"`
 * @arg size {sm | md | lg} [lg] - Side drawer width: kit `sm`, no modifier for md, kit `lg`; omitted or unknown renders lg
 * @arg animated {boolean} [true] - Kit `animated` modifier: slides in and out when the user allows motion; false opens without motion
 * @arg closeOnBackdrop {boolean} [true] - Set false to ignore clicks outside the drawer
 * @arg closeOnEsc {boolean} [true] - Set false to ignore Escape
 * @arg bodyLabel {string} - Names a scrolling body with no focusable control: the body gets `role="region"`, `tabIndex={0}` and this `aria-label`, so keyboard users can focus and scroll it
 * @callback onClose () - Close requested by the close button, the backdrop or Escape; the caller sets `open` to false
 * @callback onClosed () - After the leave transition has finished, or on unmount while still mounted; reset form state here so it does not flash during the slide out
 * @block header - Content of `wu-drawer-header`; replaces the title and close button. A function receives the title id for `aria-labelledby`
 * @block body - Body content in `wu-drawer-body`; wins over children
 * @block default - Body content as children when no `body` is given
 * @block footer - Action row in `wu-drawer-footer`
 * @attribute ...rest - Lands on the `dialog`; `className` is appended to the kit classes
 * @state aria-labelledby - The title id on the `dialog` while `header` or `title` is given
 * @example tsx
 *   <Drawer open={open} title="Unit filters" placement="start" onClose={close}>...</Drawer>
 * @example tsx
 *   <Drawer
 *     open={drawerOpen}
 *     title="Unit filters"
 *     size="md"
 *     onClose={close}
 *     onClosed={afterClosed}
 *     body={<Field label="Area">...</Field>}
 *     footer={<Button text="Close" onClick={close} />}
 *   />
 * @example tsx
 *   <Drawer
 *     open={open}
 *     onClose={close}
 *     header={(titleId) => (
 *       <h2 id={titleId} className="wu-drawer-title">Custom header</h2>
 *     )}
 *     body="..."
 *   />
 * @since 1.0.0
 */
export const Drawer = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDialogElement, DrawerProps>(function Drawer({
  open,
  title,
  placement,
  size,
  animated,
  closeOnBackdrop,
  closeOnEsc,
  bodyLabel,
  onClose,
  onClosed,
  header,
  body,
  footer,
  children,
  className,
  ...rest
}, callerRef) {
  const id = useId();
  const titleId = `wu-drawer-title-${id}`;
  const marker = useRef<HTMLSpanElement>(null);
  const dialog = useRef<HTMLDialogElement | null>(null);
  const setDialog = useCallback(
    (element: HTMLDialogElement | null) => {
      dialog.current = element;
      assignRef(callerRef, element);
    },
    [callerRef],
  );
  const [isMounted, setIsMounted] = useState(Boolean(open));
  const [isVisible, setIsVisible] = useState(Boolean(open));
  const mounted = useRef(isMounted);
  const latestOnClosed = useRef(onClosed);
  latestOnClosed.current = onClosed;

  const close = () => onClose?.();

  // Mounted while open or still animating out; visible drives showModal() and close().
  useDialogTransition(marker, Boolean(open), {
    onOpen: () => {
      mounted.current = true;
      setIsMounted(true);
    },
    onVisible: () => setIsVisible(true),
    onHide: () => setIsVisible(false),
    onHidden: () => {
      const wasMounted = mounted.current;
      mounted.current = false;
      setIsMounted(false);
      // Pages clear their form state here, so it does not flash during the slide out.
      if (wasMounted) latestOnClosed.current?.();
    },
    durationFrom: () => dialog.current,
  });

  useDialog(dialog, isVisible, { onClose: close, closeOnEsc, closeOnBackdrop: closeOnBackdrop !== false });

  // Unmounted before the leave timer fires, so the close resolves here, queued so the caller's
  // reset does not run inside the unmounting render. A remount cancels it.
  const pendingClosed = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    clearTimeout(pendingClosed.current);
    return () => {
      if (mounted.current) pendingClosed.current = setTimeout(() => latestOnClosed.current?.(), 0);
    };
  }, []);

  const sizeClass = typeof size === 'string' && Object.hasOwn(SIZE_CLASSES, size) ? SIZE_CLASSES[size] : 'lg';
  const classes = classNames('wu-drawer', lookup(PLACEMENT_CLASSES, placement), sizeClass, animated !== false && 'animated', className);
  const hasHeader = typeof header === 'function' || hasNode(header);

  return (
    <>
      {/* Always rendered, so the drawer stays mounted through its leave transition. */}
      <span hidden ref={marker} />
      {isMounted && (
        <dialog
          ref={setDialog}
          aria-labelledby={hasHeader || title ? titleId : undefined}
          data-test-wu-drawer=""
          {...rest}
          className={classes}
        >
          {hasHeader ? (
            <header className="wu-drawer-header">{typeof header === 'function' ? header(titleId) : header}</header>
          ) : title ? (
            <header className="wu-drawer-header">
              <h2 id={titleId} className="wu-drawer-title" data-test-wu-drawer-title="">
                {title}
              </h2>
              <button type="button" className="wu-drawer-close" aria-label="Close" data-test-wu-drawer-close="" onClick={close} />
            </header>
          ) : null}

          <div className="wu-drawer-body" role={bodyLabel ? 'region' : undefined} tabIndex={bodyLabel ? 0 : undefined} aria-label={bodyLabel || undefined} data-test-wu-drawer-body="">
            {hasNode(body) ? body : children}
          </div>

          {hasNode(footer) && (
            <footer className="wu-drawer-footer" data-test-wu-drawer-footer="">
              {footer}
            </footer>
          )}

          {/* Menus and tooltips opened inside the dialog render here; outside it they would be inert. */}
          <div className="wu-layer" />
        </dialog>
      )}
    </>
  );
}), { displayName: 'Drawer' });
