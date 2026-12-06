'use client';

import { TOOLTIP_ID } from '../utils/constants';
import { Store } from './-store';
import { useService } from './-context';

// Logical only. TooltipHost resolves these to physical modifiers per `dir`.
const PLACEMENTS = ['top', 'bottom', 'start', 'end', 'top-start', 'top-end', 'bottom-start', 'bottom-end'];
const DEFAULT_PLACEMENT = 'top';
const OPEN_DELAY = 120;
const THEMES = ['light', 'dark'] as const;

export type TooltipTheme = (typeof THEMES)[number];

function normalizeTheme(raw: string | null): TooltipTheme | null {
  return THEMES.find((theme) => theme === raw) ?? null;
}

function normalizePlacement(raw: string | null): string {
  const value = String(raw ?? '').trim().toLowerCase();
  return PLACEMENTS.includes(value) ? value : DEFAULT_PLACEMENT;
}

// Re-exported for this module's import path; the value lives in a server-safe module.
export { TOOLTIP_ID };

export class TooltipService extends Store {
  content: string | null = null;
  placement = DEFAULT_PLACEMENT;
  theme: TooltipTheme | null = null;
  anchor: DOMRect | null = null;
  // The trigger element, so TooltipHost can render into the layer nearest it.
  target: Element | null = null;

  #trigger: Element | null = null;
  #openTask: ReturnType<typeof setTimeout> | null = null;
  #ownsDescribedBy = false;
  #observer: MutationObserver | null = null;

  get isVisible(): boolean {
    return this.content !== null;
  }

  show(trigger: Element | null | undefined): void {
    const content = trigger?.getAttribute('data-tooltip');
    if (!trigger || !content || trigger === this.#trigger) {
      return;
    }

    this.#clearPending();
    this.#releaseTrigger();
    this.#trigger = trigger;

    this.#openTask = setTimeout(() => {
      this.#openTask = null;
      if (this.#trigger !== trigger || !trigger.isConnected) {
        return;
      }

      this.placement = normalizePlacement(trigger.getAttribute('data-tooltip-position'));
      this.theme = normalizeTheme(trigger.getAttribute('data-tooltip-theme'));
      this.anchor = trigger.getBoundingClientRect();
      this.target = trigger;
      this.content = content;

      if (!trigger.hasAttribute('aria-describedby')) {
        trigger.setAttribute('aria-describedby', TOOLTIP_ID);
        this.#ownsDescribedBy = true;
      }

      this.#observer = new MutationObserver(() => {
        const next = trigger.getAttribute('data-tooltip');
        if (next) {
          this.content = next;
          this.notify();
        } else {
          this.hide();
        }
      });
      this.#observer.observe(trigger, { attributes: true, attributeFilter: ['data-tooltip'] });
      this.notify();
    }, OPEN_DELAY);
  }

  // Called on every missed pointer move; the guard avoids a re-render when nothing changes.
  hide(): void {
    if (!this.#trigger && !this.#openTask && this.content === null) {
      return;
    }

    this.#clearPending();
    this.#releaseTrigger();
    this.content = null;
    this.anchor = null;
    this.target = null;
    this.notify();
  }

  isCurrentTrigger(element: Element | null | undefined): boolean {
    return Boolean(element) && element === this.#trigger;
  }

  destroy(): void {
    this.hide();
  }

  #clearPending(): void {
    if (this.#openTask) {
      clearTimeout(this.#openTask);
      this.#openTask = null;
    }
  }

  #releaseTrigger(): void {
    this.#observer?.disconnect();
    this.#observer = null;
    if (this.#ownsDescribedBy) {
      this.#trigger?.removeAttribute('aria-describedby');
      this.#ownsDescribedBy = false;
    }
    this.#trigger = null;
  }
}

/**
 * @service useTooltip
 * Holds the one tooltip `TooltipHost` renders, read from a trigger's `data-tooltip` attributes.
 *
 * Returns the `TooltipService` of the nearest `WovenProvider`. `show` waits 120ms, then reads
 * `data-tooltip` (the text), `data-tooltip-position` (top, bottom, start, end, top-start, top-end,
 * bottom-start or bottom-end; anything else renders top) and `data-tooltip-theme` (light or dark;
 * anything else keeps the default look), snapshots the
 * trigger rectangle and sets the trigger's `aria-describedby` to `wu-tooltip-active` unless it
 * already has one. It watches `data-tooltip` for live text and hides once the attribute is
 * removed. The module also re-exports `TOOLTIP_ID`, that id, from `utils/constants`, so server code
 * reads the string there. Throws outside a `WovenProvider`.
 *
 * @method show (trigger) - Shows the trigger's tooltip after the delay; ignored for the current trigger or one without `data-tooltip`
 * @method hide () - Hides, cancels a pending show and removes the `aria-describedby` it wrote
 * @method isCurrentTrigger (element) => boolean - True while the element owns the visible or pending tooltip
 * @state content - Tooltip text; null while hidden
 * @state placement - Logical placement
 * @state theme - "light" or "dark" from `data-tooltip-theme`; null for the default look
 * @state anchor - `DOMRect` snapshot of the trigger
 * @state target - Trigger element, from which the host picks its layer
 * @state isVisible - True while `content` is set
 * @state aria-describedby - Written on a trigger that has none, removed on hide
 * @example tsx
 *   const tooltip = useTooltip();
 *   tooltip.show(buttonRef.current);
 *   tooltip.hide();
 * @example tsx
 *   <Button text="Hover me" data-tooltip="Default placement is top" />
 * @since 1.0.0
 */
export function useTooltip(): TooltipService {
  return useService('tooltip', 'useTooltip');
}
