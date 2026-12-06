'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { WovenContext, type WovenServices } from '../services/-context';
import { DialogsService } from '../services/dialogs';
import { LayerService } from '../services/layer';
import { NotificationsService } from '../services/notifications';
import { TooltipService } from '../services/tooltip';
import { WovenStorageService } from '../services/woven-storage';
import { DialogHost } from './dialog-host';
import { LayerHost } from './layer-host';
import { ToastRegion } from './toast-region';
import { TooltipHost } from './tooltip-host';

export interface WovenProviderProps {
  hosts?: boolean;
  children?: ReactNode;
}

/**
 * @component WovenProvider
 * Holds the kit services and mounts the hosts once, after the app content.
 *
 * Wrap the app once, at its root. The provider creates one of each service (`useDialogs`,
 * `useLayer`, `useNotifications`, `useTooltip`, `useWovenStorage`) and renders its children, then
 * the hosts in this order: `ToastRegion`, `LayerHost`, `TooltipHost`, `DialogHost`. `TooltipHost`
 * comes after `LayerHost`, so a tooltip on a menu item paints above the menu. With `hosts={false}`
 * it renders only its children, and the app mounts the hosts itself in the same order, for
 * example to pass `position` to `ToastRegion`. On unmount it cancels pending toast timers, hides
 * the tooltip and removes the fallback layer.
 *
 * @arg hosts {boolean} [true] - Mounts the four hosts after the children; set false to place them yourself
 * @block default - The app, as children
 * @example tsx
 *   // app/layout.tsx or main.tsx
 *   <WovenProvider>
 *     <App />
 *   </WovenProvider>
 * @example tsx
 *   <WovenProvider hosts={false}>
 *     <App />
 *     <ToastRegion position="top-end" />
 *     <LayerHost />
 *     <TooltipHost />
 *     <DialogHost />
 *   </WovenProvider>
 * @since 1.0.0
 */
export function WovenProvider({ hosts = true, children }: WovenProviderProps) {
  const [services] = useState<WovenServices>(() => ({
    dialogs: new DialogsService(),
    layer: new LayerService(),
    notifications: new NotificationsService(),
    tooltip: new TooltipService(),
    wovenStorage: new WovenStorageService(),
  }));

  useEffect(() => {
    services.notifications.resume();
    return () => {
      services.notifications.destroy();
      services.tooltip.destroy();
      services.layer.destroy();
    };
  }, [services]);

  return (
    <WovenContext.Provider value={services}>
      {children}
      {hosts && (
        <>
          <ToastRegion />
          <LayerHost />
          <TooltipHost />
          <DialogHost />
        </>
      )}
    </WovenContext.Provider>
  );
}
