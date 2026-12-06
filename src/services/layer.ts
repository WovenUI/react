'use client';

import { Store } from './-store';
import { useService } from './-context';

// Hosts for anchored kit elements (menus, popovers, tooltips), so they escape overflow clipping.
// A modal dialog makes everything outside it inert, so an overlay whose trigger sits in an open
// dialog renders into that dialog's layer.
export class LayerService extends Store {
  host: HTMLElement | null = null;

  // Weak keys, so a dialog removed without unregistering is not kept alive.
  dialogLayers = new WeakMap<Element, HTMLElement>();

  // Tests and pages without LayerHost fall back to a div on body.
  #fallback: HTMLElement | null = null;

  register(element: HTMLElement): void {
    this.host = element;
    this.notify();
  }

  unregister(element: HTMLElement): void {
    if (this.host === element) {
      this.host = null;
      this.notify();
    }
  }

  // Called by ConfirmModal (and later Modal and Drawer) for their own layer.
  registerDialogLayer(dialog: Element, element: HTMLElement): void {
    this.dialogLayers.set(dialog, element);
  }

  unregisterDialogLayer(dialog: Element): void {
    this.dialogLayers.delete(dialog);
  }

  // The body-level layer.
  get element(): HTMLElement {
    if (this.host) return this.host;
    if (!this.#fallback) {
      this.#fallback = document.createElement('div');
      this.#fallback.className = 'wu-layer';
      document.body.append(this.#fallback);
    }
    return this.#fallback;
  }

  elementFor(trigger: Element | null | undefined): HTMLElement {
    const dialog = trigger?.closest?.('dialog[open]');
    const layer = dialog ? this.dialogLayers.get(dialog) : null;
    return layer?.isConnected ? layer : this.element;
  }

  destroy(): void {
    this.dialogLayers = new WeakMap();
    this.#fallback?.remove();
    this.#fallback = null;
  }
}

/**
 * @service useLayer
 * Hosts anchored overlays (menus, popovers, tooltips) at body level, or inside the open dialog that holds their trigger.
 *
 * Returns the `LayerService` of the nearest `WovenProvider`. A body-level host escapes overflow
 * clipping. A modal dialog makes everything outside it inert, so an overlay whose trigger sits in
 * an open dialog renders into that dialog's own layer, registered by the dialog component.
 * `LayerHost` registers the body-level `wu-layer` element; without it a fallback `div.wu-layer` is
 * appended to the body on first use and removed when the provider unmounts. Render an overlay
 * with `createPortal` into `elementFor(trigger)`, resolved when it opens. Throws outside a
 * `WovenProvider`.
 *
 * @method register (element) - Sets the body-level host; called by `LayerHost` on mount
 * @method unregister (element) - Clears the host when it is this element; called by `LayerHost` on unmount
 * @method registerDialogLayer (dialog, element) - Maps an open dialog to its own layer element
 * @method unregisterDialogLayer (dialog) - Forgets the dialog's layer
 * @method elementFor (trigger) => HTMLElement - The connected layer of the nearest open dialog holding the trigger, else `element`
 * @state element - The registered body-level host, else the fallback element
 * @state host - Registered host element, or null
 * @example tsx
 *   const layer = useLayer();
 *   return open ? createPortal(<div className="wu-popover">...</div>, layer.elementFor(triggerRef.current)) : null;
 * @since 1.0.0
 */
export function useLayer(): LayerService {
  return useService('layer', 'useLayer');
}
