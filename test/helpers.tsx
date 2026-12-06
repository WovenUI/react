import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { WovenProvider } from '../src/components/woven-provider';
import type { WovenServices } from '../src/services/-context';
import { useDialogs } from '../src/services/dialogs';
import { useLayer } from '../src/services/layer';
import { useNotifications } from '../src/services/notifications';
import { useTooltip } from '../src/services/tooltip';
import { useWovenStorage } from '../src/services/woven-storage';

// Renders inside one WovenProvider and hands back its services, read through the public hooks.
export function renderWithServices(ui: ReactNode, { hosts = false } = {}) {
  const services = {} as WovenServices;
  function Probe() {
    services.dialogs = useDialogs();
    services.layer = useLayer();
    services.notifications = useNotifications();
    services.tooltip = useTooltip();
    services.wovenStorage = useWovenStorage();
    return null;
  }
  // A wrapper, so rerender() keeps the same provider and services.
  const wrapper = ({ children }: { children: ReactNode }) => (
    <WovenProvider hosts={hosts}>
      <Probe />
      {children}
    </WovenProvider>
  );
  const result = render(ui, { wrapper });
  return { ...result, services };
}

export function deferred<T = void>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

// The node's own text, ignoring its children: the label next to an icon span.
export function labelNode(root: Element, text: string): ChildNode | undefined {
  return Array.from(root.childNodes).find((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim() === text);
}

export function isBefore(a: Node | null | undefined, b: Node | null | undefined): boolean {
  return Boolean(a && b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
}

// jsdom has no layout and no checkVisibility; this makes every element count as visible.
export function stubVisibility(visible = true): () => void {
  Object.defineProperty(HTMLElement.prototype, 'checkVisibility', { configurable: true, value: () => visible });
  return () => {
    delete (HTMLElement.prototype as Partial<HTMLElement>).checkVisibility;
  };
}
