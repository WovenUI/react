'use client';

import { Store } from './-store';
import { useService } from './-context';

export interface Toast {
  id: number;
  message: string;
  type: string;
}

export class NotificationsService extends Store {
  toasts: Toast[] = [];

  #nextId = 0;
  #timers = new Set<ReturnType<typeof setTimeout>>();
  #expiries = new Map<number, number>();

  add(message: string, type = 'info', duration = 4000): number {
    const id = ++this.#nextId;
    this.toasts = [...this.toasts, { id, message, type }];
    this.notify();

    if (duration > 0) {
      this.#expiries.set(id, Date.now() + duration);
      this.#schedule(id, duration);
    }

    return id;
  }

  #schedule(id: number, delay: number): void {
    const timer = setTimeout(() => {
      this.#timers.delete(timer);
      this.remove(id);
    }, delay);
    this.#timers.add(timer);
  }

  success(message: string, duration?: number): number {
    return this.add(message, 'success', duration);
  }

  info(message: string, duration?: number): number {
    return this.add(message, 'info', duration);
  }

  error(message: string, duration = 0): number {
    return this.add(message, 'error', duration);
  }

  warning(message: string, duration?: number): number {
    return this.add(message, 'warning', duration);
  }

  remove(id: number): void {
    this.#expiries.delete(id);
    this.toasts = this.toasts.filter((t) => t.id !== id);
    this.notify();
  }

  clear(): void {
    this.#expiries.clear();
    this.toasts = [];
    this.notify();
  }

  // Cancels pending auto-dismiss timers; called when the provider unmounts.
  destroy(): void {
    for (const timer of this.#timers) clearTimeout(timer);
    this.#timers.clear();
  }

  // Re-arms the timers destroy() cancelled, so a provider remounted by StrictMode keeps expiring toasts.
  resume(): void {
    this.destroy();
    for (const [id, expiry] of this.#expiries) this.#schedule(id, Math.max(0, expiry - Date.now()));
  }
}

/**
 * @service useNotifications
 * Queues toast messages that `ToastRegion` renders.
 *
 * Returns the `NotificationsService` of the nearest `WovenProvider`. Each toast is
 * `{ id, message, type }`. A toast with a duration above 0 removes itself after that many
 * milliseconds; a duration of 0 keeps it until `remove` or `clear`. Throws outside a
 * `WovenProvider`.
 *
 * @method add (message, type = "info", duration = 4000) => id - Queues a toast and returns its id
 * @method success (message, duration = 4000) => id - Queues a success toast
 * @method info (message, duration = 4000) => id - Queues an info toast
 * @method warning (message, duration = 4000) => id - Queues a warning toast
 * @method error (message, duration = 0) => id - Queues an error toast, sticky by default
 * @method remove (id) - Dismisses one toast
 * @method clear () - Dismisses all toasts
 * @state toasts - Array of `{ id, message, type }` entries, oldest first
 * @example tsx
 *   const notifications = useNotifications();
 *   notifications.success('Contact saved');
 *   const id = notifications.add('Syncing contacts', 'info', 0);
 *   notifications.remove(id);
 * @since 1.0.0
 */
export function useNotifications(): NotificationsService {
  return useService('notifications', 'useNotifications');
}
