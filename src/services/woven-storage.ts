'use client';

import { Store } from './-store';
import { useService } from './-context';

// Browser-local store for kit UI state such as table layouts. The host app sets `keyPrefix` to
// scope keys per user; left unset, keys are global to the browser.
export class WovenStorageService extends Store {
  keyPrefix = 'woven-';

  #key(key: string): string {
    return `${this.keyPrefix}${key}`;
  }

  get<T = unknown>(key: string, defaultValue: T | null = null): T | null {
    try {
      const raw = localStorage.getItem(this.#key(key));
      return raw !== null ? (JSON.parse(raw) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(this.#key(key), JSON.stringify(value));
    } catch {
      // storage full or unavailable
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(this.#key(key));
    } catch {
      // storage unavailable
    }
  }
}

/**
 * @service useWovenStorage
 * Keeps kit UI state, such as data table layouts, in the browser's `localStorage` as JSON.
 *
 * Returns the `WovenStorageService` of the nearest `WovenProvider`. Every key is prefixed with
 * `keyPrefix`, `woven-` by default. The host app sets `keyPrefix` to scope keys per user; left at
 * the default, keys are shared by everyone using the browser. Storage errors are swallowed: an
 * unreadable or unparsable value returns the default, a failed write or remove does nothing.
 * Throws outside a `WovenProvider`.
 *
 * @method get (key, defaultValue = null) => value - The parsed value under the prefixed key, else `defaultValue`
 * @method set (key, value) - Stores the value as JSON
 * @method remove (key) - Deletes the key
 * @state keyPrefix - Plain property prepended to every key; set it once, for example after sign-in
 * @example tsx
 *   const wovenStorage = useWovenStorage();
 *   wovenStorage.keyPrefix = `woven-${user.id}-`;
 * @example tsx
 *   wovenStorage.set('table-units', { hidden: ['email'] });
 *   const layout = wovenStorage.get('table-units', {});
 *   wovenStorage.remove('table-units');
 * @since 1.0.0
 */
export function useWovenStorage(): WovenStorageService {
  return useService('wovenStorage', 'useWovenStorage');
}
