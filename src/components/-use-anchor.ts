'use client';

import { useLayoutEffect, useRef, type RefObject } from 'react';

const EDGE = 8;
const DEFAULT_GAP = 4;

export interface AnchorOptions {
  placement?: string;
  align?: string;
  gap?: number;
  matchWidth?: boolean;
  onDismiss?: () => void;
}

interface Area {
  top: number;
  left: number;
  bottom: number;
  right: number;
}

// Port of the Ember `anchor` modifier. Positions a layer element against its trigger,
// viewport-fixed, flipping to the opposite side when there is no room, and calls `onDismiss`
// once the trigger is disconnected or leaves the viewport or a clipping ancestor.
export function useAnchor(ref: RefObject<HTMLElement | null>, trigger: HTMLElement | null, options: AnchorOptions): void {
  const latest = useRef(options);
  latest.current = options;
  const { placement, align, gap, matchWidth } = options;

  // Ember's modify(): a reposition on insert and on every argument change.
  useLayoutEffect(() => {
    reposition(ref.current, trigger, latest.current);
  }, [ref, trigger, placement, align, gap, matchWidth]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !trigger) return;
    let trackFrame: number | null = null;
    let resizeFrame: number | null = null;

    // One pass per frame: scroll fires continuously and reposition reads layout.
    const onViewportChange = () => {
      if (trackFrame) return;
      trackFrame = requestAnimationFrame(() => {
        trackFrame = null;
        if (triggerOffViewport(trigger)) {
          latest.current.onDismiss?.();
          return;
        }
        reposition(element, trigger, latest.current);
      });
    };

    // Async content resizes it after open; deferred a frame so repositioning cannot loop the observer.
    const observer = new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = null;
        reposition(element, trigger, latest.current);
      });
    });
    observer.observe(element);

    // Skip scrolls caused by the open itself (focus into view).
    let frame: number | null = requestAnimationFrame(() => {
      frame = null;
      window.addEventListener('scroll', onViewportChange, { capture: true, passive: true });
      window.addEventListener('resize', onViewportChange, { passive: true });
    });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      if (trackFrame) cancelAnimationFrame(trackFrame);
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      window.removeEventListener('scroll', onViewportChange, true);
      window.removeEventListener('resize', onViewportChange);
      observer.disconnect();
    };
  }, [ref, trigger]);
}

// Off once the trigger is fully outside the viewport or a clipping ancestor, such as a scrolled table.
function triggerOffViewport(trigger: HTMLElement): boolean {
  if (!trigger.isConnected) return true;
  const { top, bottom, left, right } = trigger.getBoundingClientRect();
  const clip = visibleArea(trigger);
  return bottom <= clip.top || right <= clip.left || top >= clip.bottom || left >= clip.right;
}

function reposition(element: HTMLElement | null, trigger: HTMLElement | null, options: AnchorOptions): void {
  if (!element?.isConnected || !trigger?.isConnected) return;
  const { placement = 'bottom', align = 'start', gap = DEFAULT_GAP, matchWidth = false } = options;

  const rect = trigger.getBoundingClientRect();
  const rtl = getComputedStyle(trigger).direction === 'rtl';
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  element.dir = rtl ? 'rtl' : 'ltr';
  element.style.position = 'fixed';
  element.style.inset = 'auto';
  element.style.margin = '0';
  element.style.transform = 'none';
  // Cleared on the false branch too, so no stale min width is left when matchWidth flips off.
  element.style.minInlineSize = matchWidth ? `${rect.width}px` : '';

  const size = element.getBoundingClientRect();
  const w = size.width;
  const h = size.height;

  const side = resolveSide(placement, rtl);
  const resolved = flipIfNeeded(side, rect, w, h, gap, vw, vh);

  let left: number;
  let top: number;
  if (resolved === 'top' || resolved === 'bottom') {
    top = resolved === 'bottom' ? rect.bottom + gap : rect.top - gap - h;
    left = alignInline(align, rect, w, rtl);
  } else {
    left = resolved === 'right' ? rect.right + gap : rect.left - gap - w;
    top = rect.top + rect.height / 2 - h / 2;
  }

  left = clamp(left, EDGE, Math.max(EDGE, vw - EDGE - w));
  top = clamp(top, EDGE, Math.max(EDGE, vh - EDGE - h));

  element.style.left = `${left}px`;
  element.style.top = `${top}px`;
  element.dataset.placement = resolved;
  element.style.setProperty('--wu-anchor--ArrowX', `${rect.left + rect.width / 2 - left}px`);
  element.style.setProperty('--wu-anchor--ArrowY', `${rect.top + rect.height / 2 - top}px`);
}

// The viewport narrowed by every ancestor that clips its overflow.
function visibleArea(element: HTMLElement): Area {
  const area = { top: 0, left: 0, bottom: window.innerHeight, right: window.innerWidth };
  for (let el = element.parentElement; el && el !== document.body; el = el.parentElement) {
    if (getComputedStyle(el).overflow === 'visible') continue;
    const box = el.getBoundingClientRect();
    area.top = Math.max(area.top, box.top);
    area.left = Math.max(area.left, box.left);
    area.bottom = Math.min(area.bottom, box.bottom);
    area.right = Math.min(area.right, box.right);
  }
  return area;
}

function resolveSide(placement: string, rtl: boolean): string {
  if (placement === 'start') return rtl ? 'right' : 'left';
  if (placement === 'end') return rtl ? 'left' : 'right';
  return placement === 'top' ? 'top' : 'bottom';
}

// Flip only when the other side actually fits; otherwise the clamp handles it, except for the inline sides.
function flipIfNeeded(side: string, rect: DOMRect, w: number, h: number, gap: number, vw: number, vh: number): string {
  const fitsBelow = rect.bottom + gap + h <= vh - EDGE;
  const fitsAbove = rect.top - gap - h >= EDGE;
  const fitsRight = rect.right + gap + w <= vw - EDGE;
  const fitsLeft = rect.left - gap - w >= EDGE;
  if (side === 'bottom' && !fitsBelow && fitsAbove) return 'top';
  if (side === 'top' && !fitsAbove && fitsBelow) return 'bottom';
  if (side === 'right' && !fitsRight && fitsLeft) return 'left';
  if (side === 'left' && !fitsLeft && fitsRight) return 'right';
  // No room on either inline side: the clamp would pull it over the trigger, so it goes below or above.
  if ((side === 'left' || side === 'right') && !fitsLeft && !fitsRight) {
    if (fitsBelow) return 'bottom';
    if (fitsAbove) return 'top';
    return vh - rect.bottom >= rect.top ? 'bottom' : 'top';
  }
  return side;
}

// The element's inline-start edge meets the trigger's inline-start edge (or end and end).
function alignInline(align: string, rect: DOMRect, w: number, rtl: boolean): number {
  if (align === 'center') return rect.left + rect.width / 2 - w / 2;
  const startEdge = rtl ? rect.right - w : rect.left;
  const endEdge = rtl ? rect.left : rect.right - w;
  return align === 'end' ? endEdge : startEdge;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
