'use client';

import { forwardRef, type ComponentProps } from 'react';
import { useNotifications } from '../services/notifications';
import { classNames } from '../utils/-class-names';
import { lookup } from '../utils/constants';

const POSITIONS = ['top-start', 'top-end', 'bottom-start'];

// The service speaks in outcomes, the kit in variants; `error` is the only name that differs.
const VARIANTS: Readonly<Record<string, string>> = { success: 'success', warning: 'warning', error: 'danger', info: 'info' };

export interface ToastRegionProps extends ComponentProps<'div'> {
  position?: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end' | (string & {});
}

/**
 * @component ToastRegion
 * Renders the toasts queued by `useNotifications`; `WovenProvider` mounts it once.
 *
 * Renders the kit `wu-toast-region` with one `wu-toast` per entry of `toasts`, keyed by id so a
 * toast never replays its entry animation. The service type maps to the kit variant: error
 * renders danger, unknown types render info. Each toast shows its message in `wu-toast-title` and
 * has a kit `wu-toast-close` button, labeled "Dismiss", that calls `remove`. Mount it yourself
 * only with `hosts={false}` on the provider, for example to pass `position`.
 *
 * @renders wu-toast-region, wu-toast, wu-toast-title, wu-toast-close
 * @arg position {top-start | top-end | bottom-start | bottom-end} [bottom-end] - Kit corner modifier; bottom-end is the kit default and adds no class, as do unknown values
 * @attribute ...rest - Lands on the `wu-toast-region` element; `className` is appended to the kit classes
 * @state aria-live - "polite" on the region, with `role="log"`
 * @example tsx
 *   <WovenProvider>
 *     <App />
 *   </WovenProvider>
 * @example tsx
 *   <ToastRegion position="top-end" />
 * @since 1.0.0
 */
export const ToastRegion = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, ToastRegionProps>(function ToastRegion({ position, className, ...rest }, callerRef) {
  const notifications = useNotifications();
  // bottom-end is the kit default, so it has no class.
  const corner = typeof position === 'string' && POSITIONS.includes(position) ? position : undefined;

  return (
    <div role="log" aria-live="polite" data-test-wu-toast-region="" {...rest} ref={callerRef} className={classNames('wu-toast-region', corner, className)}>
      {notifications.toasts.map((toast) => (
        <div key={toast.id} className={`wu-toast ${lookup(VARIANTS, toast.type) ?? 'info'}`} data-test-toast="" data-test-toast-type={toast.type}>
          <p className="wu-toast-title">{toast.message}</p>
          <button
            type="button"
            className="wu-toast-close"
            aria-label="Dismiss"
            data-test-toast-dismiss=""
            onClick={() => notifications.remove(toast.id)}
          />
        </div>
      ))}
    </div>
  );
}), { displayName: 'ToastRegion' });
