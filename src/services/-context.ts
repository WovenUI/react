'use client';

import { createContext, useContext, useSyncExternalStore } from 'react';
import type { DialogsService } from './dialogs';
import type { LayerService } from './layer';
import type { NotificationsService } from './notifications';
import type { TooltipService } from './tooltip';
import type { WovenStorageService } from './woven-storage';

export interface WovenServices {
  dialogs: DialogsService;
  layer: LayerService;
  notifications: NotificationsService;
  tooltip: TooltipService;
  wovenStorage: WovenStorageService;
}

export const WovenContext = /* @__PURE__ */ createContext<WovenServices | null>(null);

// Returns the provider's service and re-renders the caller whenever it changes.
export function useService<K extends keyof WovenServices>(key: K, hook: string): WovenServices[K] {
  const services = useContext(WovenContext);
  if (!services) {
    throw new Error(`${hook}() needs a <WovenProvider> above it`);
  }
  const service = services[key];
  useSyncExternalStore(service.subscribe, service.getSnapshot, service.getSnapshot);
  return service;
}
