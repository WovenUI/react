'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useLayer } from '../services/layer';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { useAnchor } from './-use-anchor';
import { POPOVER_MANUAL } from './-popover-attribute';
import { assignRef } from './-use-native-change';

const PLACEMENTS = ['top', 'bottom', 'start', 'end'];
const TRIGGER_FOCUSABLE = 'input, button, [tabindex]';
const TABBABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function tabbables(root: Element): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter((el) => el.getClientRects().length > 0);
}

export interface PopoverProps extends Omit<ComponentProps<'div'>, 'title' | 'children' | 'onToggle'> {
  title?: string;
  placement?: 'top' | 'bottom' | 'start' | 'end' | (string & {});
  align?: 'end' | (string & {});
  open?: boolean;
  onToggle?: (open: true) => void;
  onClose?: () => void;
  trigger?: ReactNode | ((toggle: () => void, isOpen: boolean) => ReactNode);
  body?: ReactNode;
  footer?: ReactNode;
}

/**
 * @component Popover
 * Opens a small non-modal panel anchored to a trigger, with an optional title and action row.
 *
 * The panel mounts only while open, portaled into the nearest `wu-layer`, so no ancestor clips it.
 * It is placed against the trigger wrapper and flips to the opposite side when it does not fit;
 * start and end move below or above the trigger when neither side fits, so the panel never covers
 * it. Escape, a click outside, or the trigger scrolling out of view closes it; closing from inside
 * the panel returns focus to the trigger. Without `open` the popover keeps its own state.
 *
 * Keyboard order follows a native popover: opening leaves focus on the trigger, Tab from the
 * trigger enters the panel (its first control, else the panel itself), Shift+Tab from the start of
 * the panel returns to the trigger, and Tab past its end moves on to the control after the trigger.
 *
 * @renders wu-popover, wu-popover-title, wu-popover-actions
 * @arg title {string} - Heading in `wu-popover-title`, an `h3`; also labels the panel
 * @arg placement {top | bottom | start | end} [bottom] - Preferred side, logical; unknown values render bottom
 * @arg align {end} - Aligns the panel to the trigger's end edge; any other value centers it
 * @arg open {boolean} - Controlled open state; omit for uncontrolled mode
 * @callback onToggle (true) - Controlled mode only: the trigger asked to open; set `open` in response
 * @callback onClose () - The popover closed, by the trigger, Escape, a click outside or the trigger leaving the viewport
 * @block trigger - The control that opens the popover: a function receiving `(toggle, isOpen)`, or a node
 * @block body - Panel content
 * @block footer - Action row in `wu-popover-actions`; rendered only when given
 * @attribute ...rest - Lands on the wrapper around the trigger, not on the panel; `className` is appended to its classes
 * @state role - `dialog` on the panel, which is a `popover="manual"` element
 * @state tabindex - `-1` on the panel, so Tab can focus a panel with no controls
 * @state aria-labelledby - Set on the panel to the title id when `title` is given
 * @example tsx
 *   <Popover
 *     title="Details"
 *     trigger={(toggle, isOpen) => <Button text="Open" onClick={toggle} aria-expanded={isOpen ? 'true' : 'false'} />}
 *     body="The popover keeps its own open state."
 *   />
 * @example tsx
 *   <Popover
 *     title="Quick actions"
 *     open={open}
 *     onToggle={setOpen}
 *     onClose={() => setOpen(false)}
 *     trigger={(toggle) => <Button text="Unit actions" onClick={toggle} />}
 *     body="Edit, duplicate, or archive this unit."
 *     footer={<Button size="sm" text="Archive" onClick={archive} />}
 *   />
 * @example tsx
 *   <Popover
 *     placement="bottom"
 *     align="end"
 *     trigger={(toggle) => <Button icon="dots-three" shape="square" aria-label="More" onClick={toggle} />}
 *     body="Aligned to the trigger's end edge."
 *   />
 * @since 1.0.0
 */
export const Popover = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, PopoverProps>(function Popover({
  title,
  placement,
  align,
  open,
  onToggle,
  onClose,
  trigger,
  body,
  footer,
  className,
  ...rest
}, callerRef) {
  const layer = useLayer();
  const titleId = `wu-popover-title-${useId()}`;
  const [internalOpen, setInternalOpen] = useState(false);
  // State, so the panel renders once the wrapper exists and is anchored to it.
  const [root, setRootState] = useState<HTMLDivElement | null>(null);
  const setRoot = useCallback(
    (element: HTMLDivElement | null) => {
      setRootState(element);
      assignRef(callerRef, element);
    },
    [callerRef],
  );
  const panelRef = useRef<HTMLDivElement | null>(null);

  const isOpen = open !== undefined ? open : internalOpen;
  const latest = useRef({ isOpen, onClose, root });
  latest.current = { isOpen, onClose, root };

  const close = useCallback(() => {
    const active = document.activeElement;
    if (active && panelRef.current?.contains(active)) {
      latest.current.root?.querySelector<HTMLElement>(TRIGGER_FOCUSABLE)?.focus();
    }
    setInternalOpen(false);
    latest.current.onClose?.();
  }, []);

  // Controlled mode: the caller owns the state, so report through onToggle.
  const toggle = () => {
    if (isOpen) {
      close();
      return;
    }
    if (open !== undefined) {
      onToggle?.(true);
      return;
    }
    setInternalOpen(true);
  };

  useEffect(() => {
    const clickOutside = (event: MouseEvent) => {
      const { isOpen: openNow, root: rootNow } = latest.current;
      const target = event.target as Node;
      if (openNow && rootNow && !rootNow.contains(target) && !panelRef.current?.contains(target)) {
        close();
      }
    };
    document.addEventListener('click', clickOutside, true);
    return () => document.removeEventListener('click', clickOutside, true);
  }, [close]);

  // The panel sits at the end of the layer, so Tab order is bridged by hand, as a native popover does.
  const moveTab = (event: KeyboardEvent, panel: HTMLElement, rootElement: HTMLElement) => {
    const own = tabbables(rootElement);
    const triggerElement = own[own.length - 1];
    const items = tabbables(panel);
    const active = document.activeElement;
    let target: HTMLElement | null | undefined = null;
    if (!panel.contains(event.target as Node)) {
      if (!event.shiftKey && event.target === triggerElement) target = items[0] || panel;
    } else if (event.shiftKey) {
      if (active === panel || active === items[0]) target = triggerElement;
    } else if (active === panel || active === items[items.length - 1]) {
      target = tabbables(document.body).find(
        (el) => !panel.contains(el) && !rootElement.contains(el) && rootElement.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    }
    if (target) {
      event.preventDefault();
      target.focus();
    }
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Tab' && isOpen && panelRef.current && root) {
      moveTab(event, panelRef.current, root);
      return;
    }
    if (event.key === 'Escape' && isOpen) {
      // Canceled too, so an open dialog underneath gets no close request.
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };

  // A portaled panel's events bubble through React to the wrapper; the DOM never sends them there.
  const onRootKeydown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.target as Node)) onKeydown(event);
  };

  return (
    <div data-test-wu-popover="" ref={setRoot} onKeyDown={onRootKeydown} {...rest} className={classNames('relative inline-block', className)}>
      {typeof trigger === 'function' ? trigger(toggle, isOpen) : trigger}

      {/* Hosted on the nearest .wu-layer so no ancestor can clip it; mounted only while open. */}
      {isOpen && root
        ? createPortal(
            <PopoverPanel
              panelRef={panelRef}
              root={root}
              title={title}
              titleId={titleId}
              placement={PLACEMENTS.includes(placement as string) ? (placement as string) : 'bottom'}
              align={align === 'end' ? 'end' : 'center'}
              onDismiss={close}
              onKeyDown={onKeydown}
              body={body}
              footer={footer}
            />,
            layer.elementFor(root),
          )
        : null}
    </div>
  );
}), { displayName: 'Popover' });

interface PopoverPanelProps {
  panelRef: { current: HTMLDivElement | null };
  root: HTMLElement;
  title?: string;
  titleId: string;
  placement: string;
  align: string;
  onDismiss: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  body: ReactNode;
  footer: ReactNode;
}

function PopoverPanel({ panelRef, root, title, titleId, placement, align, onDismiss, onKeyDown, body, footer }: PopoverPanelProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Shown before the anchor measures it; kit open styles key on :popover-open.
  useLayoutEffect(() => {
    const element = ref.current!;
    panelRef.current = element;
    element.showPopover?.();
    return () => {
      panelRef.current = null;
    };
  }, [panelRef]);

  useAnchor(ref, root, { placement, align, gap: 8, onDismiss });

  return (
    <div
      ref={ref}
      className="wu-popover"
      role="dialog"
      {...POPOVER_MANUAL}
      tabIndex={-1}
      aria-labelledby={title ? titleId : undefined}
      data-test-wu-popover-content=""
      onKeyDown={onKeyDown}
    >
      {title && (
        <h3 id={titleId} className="wu-popover-title" data-test-wu-popover-title="">
          {title}
        </h3>
      )}

      <div data-test-wu-popover-body="">{body}</div>

      {hasNode(footer) && (
        <div className="wu-popover-actions" data-test-wu-popover-footer="">
          {footer}
        </div>
      )}
    </div>
  );
}
