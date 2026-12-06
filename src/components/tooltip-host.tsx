'use client';

import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type ComponentProps } from 'react';
import { createPortal } from 'react-dom';
import { useLayer } from '../services/layer';
import { useTooltip } from '../services/tooltip';
import { TOOLTIP_ID } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { tooltipFit } from './-tooltip-fit';
import { assignRef } from './-use-native-change';

const GAP = 8;
const EDGE = 8;
const FLIP_MARGIN = 64;
const MAX_WIDTH = 260; // core --wu-tooltip--WidthLarge, the kit's --wu-tooltip--MaxWidth
const ARROW_LEAD = 16; // core: arrow center 16px from the box corner
// Width a side-placed tooltip needs before it flips to the other side.
const SIDE_ROOM = 260;

// Physical modifier per logical placement, as [ltr, rtl].
const PHYSICAL: Readonly<Record<string, [string, string]>> = {
  start: ['left', 'right'],
  end: ['right', 'left'],
  'top-start': ['top-left', 'top-right'],
  'top-end': ['top-right', 'top-left'],
  'bottom-start': ['bottom-left', 'bottom-right'],
  'bottom-end': ['bottom-right', 'bottom-left'],
};

// A side placement with no room flips to the other side, so the hint never has to be slid on top
// of the control it describes.
function flipSide(side: string, rect: DOMRect): string {
  const roomLeft = rect.left >= SIDE_ROOM;
  const roomRight = rect.right <= window.innerWidth - SIDE_ROOM;
  // Neither side fits, as on a phone: use the block axis instead.
  if (!roomLeft && !roomRight) {
    return rect.top < window.innerHeight / 2 ? 'bottom' : 'top';
  }
  if (side === 'left' && !roomLeft) return 'right';
  if (side === 'right' && !roomRight) return 'left';
  return side;
}

// A `top` box grows upward, so it flips only when the trigger sits near the top edge.
function flipVertical(placement: string, rect: DOMRect): string {
  if (placement.startsWith('top') && rect.top < FLIP_MARGIN) {
    return placement.replace('top', 'bottom');
  }
  if (placement.startsWith('bottom') && rect.bottom > window.innerHeight - FLIP_MARGIN) {
    return placement.replace('bottom', 'top');
  }
  return placement;
}

// Leading edge of the panel, placed so the arrow lands just inside the trigger's leading edge.
function cornerAnchor(rect: DOMRect, extendsRight: boolean): number {
  const lead = Math.min(ARROW_LEAD, rect.width / 2);
  return extendsRight ? rect.right - lead - ARROW_LEAD : rect.left + lead + ARROW_LEAD;
}

// `-left` extends leftward from the trigger, so it is the one that overflows on the left.
function flipCorner(placement: string, rect: DOMRect): string {
  const fitsLeftward = cornerAnchor(rect, false) - MAX_WIDTH >= EDGE;
  const fitsRightward = cornerAnchor(rect, true) + MAX_WIDTH <= window.innerWidth - EDGE;

  if (placement.endsWith('-left') && !fitsLeftward && fitsRightward) {
    return placement.replace('-left', '-right');
  }
  if (placement.endsWith('-right') && !fitsRightward && fitsLeftward) {
    return placement.replace('-right', '-left');
  }
  return placement;
}

function resolvePlacement(logical: string, rect: DOMRect | null): string {
  const pair = PHYSICAL[logical];
  const placement = pair ? pair[document.documentElement.dir === 'rtl' ? 1 : 0] : logical;
  if (!rect) return placement;
  if (placement === 'left' || placement === 'right') return flipSide(placement, rect);
  return flipCorner(flipVertical(placement, rect), rect);
}

function placementStyle(placement: string, rect: DOMRect | null): CSSProperties {
  if (!rect) return {};

  const centerX = Math.min(Math.max(rect.left + rect.width / 2, EDGE), window.innerWidth - EDGE);
  const centerY = rect.top + rect.height / 2;

  switch (placement) {
    case 'top-left':
      return { left: cornerAnchor(rect, false), top: rect.top - GAP };
    case 'top-right':
      return { left: cornerAnchor(rect, true), top: rect.top - GAP };
    case 'bottom-left':
      return { left: cornerAnchor(rect, false), top: rect.bottom + GAP };
    case 'bottom-right':
      return { left: cornerAnchor(rect, true), top: rect.bottom + GAP };
    case 'bottom':
      return { left: centerX, top: rect.bottom + GAP };
    case 'left':
      return { right: window.innerWidth - rect.left + GAP, top: centerY };
    case 'right':
      return { left: rect.right + GAP, top: centerY };
    default:
      return { left: centerX, bottom: window.innerHeight - rect.top + GAP };
  }
}

/**
 * @component TooltipHost
 * Shows the one tooltip for every `data-tooltip` trigger on the page; `WovenProvider` mounts it once.
 *
 * Installs delegated document listeners: pointer over and focus show the tooltip of the nearest
 * `[data-tooltip]` through `useTooltip`; pointer out, focus out, a touch elsewhere, scroll and
 * resize hide it; Escape hides it and is canceled only while one shows, so the same key does not
 * also close a dialog. While visible it renders one `wu-tooltip` element with a
 * `wu-tooltip-arrow`, both styled in `styles/tooltip.scss`, into the layer nearest the trigger
 * (`elementFor`) through a portal, with the id `wu-tooltip-active`. The logical
 * `data-tooltip-position` resolves to a physical `m-{side}` class for the document direction,
 * then flips when there is no room. `data-tooltip-theme="light"` or `"dark"` fixes the theme:
 * the element gets that `data-theme` and the `m-surface` class. After each render it
 * keeps the box inside the viewport and its arrow on the trigger. Mount it yourself only with
 * `hosts={false}` on the provider.
 *
 * @attribute ...rest - Lands on the rendered `wu-tooltip` element; `className` is appended to the kit classes
 * @state role - "tooltip" on the rendered element, whose id is the trigger's `aria-describedby`
 * @example tsx
 *   <WovenProvider>
 *     <App />
 *   </WovenProvider>
 * @example tsx
 *   <Button icon="plugs" shape="square" aria-label="Re-pair" data-tooltip="Re-pair device" />
 * @example tsx
 *   <Button text="Dark" data-tooltip="Dark tooltip on any page" data-tooltip-position="bottom-start" data-tooltip-theme="dark" />
 * @since 1.0.0
 */
export const TooltipHost = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, ComponentProps<'div'>>(function TooltipHost({ className, style, ...rest }, callerRef) {
  const tooltip = useTooltip();
  const layer = useLayer();
  const ref = useRef<HTMLDivElement | null>(null);
  const setRef = useCallback(
    (element: HTMLDivElement | null) => {
      ref.current = element;
      assignRef(callerRef, element);
    },
    [callerRef],
  );
  const placement = resolvePlacement(tooltip.placement, tooltip.anchor);

  useEffect(() => {
    const onPointerOver = (event: Event) => {
      const trigger = (event.target as Element | null)?.closest?.('[data-tooltip]');
      if (trigger) {
        tooltip.show(trigger);
      } else {
        tooltip.hide();
      }
    };

    const onPointerOut = (event: MouseEvent) => {
      const trigger = (event.target as Element | null)?.closest?.('[data-tooltip]');
      if (trigger && !trigger.contains(event.relatedTarget as Node | null)) {
        tooltip.hide();
      }
    };

    const onFocusIn = (event: Event) => {
      const trigger = (event.target as Element | null)?.closest?.('[data-tooltip]');
      if (trigger) {
        tooltip.show(trigger);
      }
    };

    const onFocusOut = (event: Event) => {
      const trigger = (event.target as Element | null)?.closest?.('[data-tooltip]');
      if (tooltip.isCurrentTrigger(trigger)) {
        tooltip.hide();
      }
    };

    // Canceled only while a tooltip shows, so the same Escape does not also close a dialog.
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && tooltip.isVisible) {
        event.preventDefault();
        tooltip.hide();
      }
    };

    const onViewportChange = () => {
      if (tooltip.isVisible) {
        tooltip.hide();
      }
    };

    // Touch fires no mouseout, so a tap elsewhere is what dismisses it.
    const onTouchStart = (event: Event) => {
      if (!(event.target as Element | null)?.closest?.('[data-tooltip]')) {
        tooltip.hide();
      }
    };

    document.addEventListener('mouseover', onPointerOver, { passive: true });
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('mouseout', onPointerOut, { passive: true });
    document.addEventListener('focusin', onFocusIn, { passive: true });
    document.addEventListener('focusout', onFocusOut, { passive: true });
    document.addEventListener('keydown', onKeydown);
    window.addEventListener('scroll', onViewportChange, { capture: true, passive: true });
    window.addEventListener('resize', onViewportChange, { passive: true });

    return () => {
      document.removeEventListener('mouseover', onPointerOver);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('mouseout', onPointerOut);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('keydown', onKeydown);
      window.removeEventListener('scroll', onViewportChange, true);
      window.removeEventListener('resize', onViewportChange);
    };
  }, [tooltip]);

  // The Ember tooltip-fit modifier: re-runs when the anchor, the text or the placement changes.
  useLayoutEffect(() => {
    if (ref.current) tooltipFit(ref.current, placement);
  }, [tooltip.anchor, tooltip.content, placement]);

  if (!tooltip.isVisible) return null;

  // Inside an open dialog the tooltip must render in that dialog's layer, or it is inert.
  return createPortal(
    <div
      ref={setRef}
      id={TOOLTIP_ID}
      role="tooltip"
      data-test-wu-tooltip=""
      data-theme={tooltip.theme ?? undefined}
      {...rest}
      style={{ ...placementStyle(placement, tooltip.anchor), ...style }}
      className={classNames('wu-tooltip', `m-${placement}`, tooltip.theme && 'm-surface', className)}
    >
      {tooltip.content}
      <span className="wu-tooltip-arrow" aria-hidden="true" />
    </div>,
    layer.elementFor(tooltip.target),
  );
}), { displayName: 'TooltipHost' });
