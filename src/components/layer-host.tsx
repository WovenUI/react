'use client';

import { forwardRef, useCallback, useLayoutEffect, useRef, type ComponentProps } from 'react';
import { useLayer } from '../services/layer';
import { classNames } from '../utils/-class-names';
import { assignRef } from './-use-native-change';

/**
 * @component LayerHost
 * Mounts the body-level layer that hosts dropdown menus, popovers and tooltips.
 *
 * `WovenProvider` mounts it after the app content; mount it yourself only with
 * `hosts={false}`. It renders an empty `div` with the `wu-layer` class (a React kit class from
 * `styles/layer.scss`: a zero-size fixed element at the modal z-index) and registers it with
 * `useLayer`, so anchored overlays escape overflow clipping. Overlays whose trigger sits in an
 * open dialog render into that dialog's own layer instead. Without the host, the layer service
 * falls back to a `div` it adds to `body`.
 *
 * @attribute ...rest - Lands on the `wu-layer` element; `className` is appended to `wu-layer`
 * @example tsx
 *   <WovenProvider hosts={false}>
 *     <App />
 *     <ToastRegion />
 *     <LayerHost />
 *     <TooltipHost />
 *     <DialogHost />
 *   </WovenProvider>
 * @example tsx
 *   // A custom overlay renders into the layer nearest its trigger
 *   const layer = useLayer();
 *   createPortal(panel, layer.elementFor(triggerRef.current));
 * @since 1.0.0
 */
export const LayerHost = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, ComponentProps<'div'>>(function LayerHost({ className, ...rest }, callerRef) {
  const layer = useLayer();
  const ref = useRef<HTMLDivElement | null>(null);
  const setRef = useCallback(
    (element: HTMLDivElement | null) => {
      ref.current = element;
      assignRef(callerRef, element);
    },
    [callerRef],
  );

  useLayoutEffect(() => {
    const element = ref.current!;
    layer.register(element);
    return () => layer.unregister(element);
  }, [layer]);

  return <div ref={setRef} data-test-wu-layer="" {...rest} className={classNames('wu-layer', className)} />;
}), { displayName: 'LayerHost' });
