'use client';

import { useCallback, useEffect, useRef, type Ref, type RefObject } from 'react';

// Fills a caller's ref, object or callback, beside the component's own.
export function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') {
    ref(node);
  } else if (ref) {
    (ref as { current: T | null }).current = node;
  }
}

// React's onChange on a text control fires on every input event. The native `change` event
// (blur or Enter) has no React prop, so it is listened to on the element. The returned ref also
// fills the caller's ref and the element ref the component reads.
export function useNativeChange<T extends HTMLInputElement | HTMLTextAreaElement>(
  handler: (event: Event) => void,
  callerRef?: Ref<T>,
): { node: RefObject<T | null>; ref: (node: T | null) => void } {
  const node = useRef<T | null>(null);
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });
  const listen = useRef((event: Event) => latest.current(event)).current;

  const ref = useCallback(
    (element: T | null) => {
      node.current?.removeEventListener('change', listen);
      node.current = element;
      element?.addEventListener('change', listen);
      assignRef(callerRef, element);
    },
    [callerRef, listen],
  );

  return { node, ref };
}
