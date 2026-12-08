'use client';

import { forwardRef, type ComponentProps, type FocusEvent, type MouseEvent } from 'react';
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
 * has a kit `wu-toast-close` button, labeled "Dismiss", that calls `remove`. The auto-dismiss
 * timers pause while the pointer or keyboard focus is in the region and resume with the time they
 * had left once both leave. Mount it yourself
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
export const ToastRegion = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, ToastRegionProps>(function ToastRegion({ position, className, onMouseEnter, onMouseLeave, onFocus, onBlur, ...rest }, callerRef) {
  const notifications = useNotifications();
  const enter = (event: MouseEvent<HTMLDivElement>) => {
    onMouseEnter?.(event);
    notifications.pause();
  };
  const focus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event);
    notifications.pause();
  };
  const leave = (event: MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(event);
    if (!event.currentTarget.matches(':focus-within')) notifications.unpause();
  };
  const blur = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event);
    const region = event.currentTarget;
    if (!region.contains(event.relatedTarget) && !region.matches(':hover')) notifications.unpause();
  };
  // bottom-end is the kit default, so it has no class.
  const corner = typeof position === 'string' && POSITIONS.includes(position) ? position : undefined;

  return (
    <div role="log" aria-live="polite" data-test-wu-toast-region="" {...rest} ref={callerRef} className={classNames('wu-toast-region', corner, className)} onMouseEnter={enter} onMouseLeave={leave} onFocus={focus} onBlur={blur}>
      {notifications.toasts.map((toast) => (
        <div key={toast.id} className={`wu-toast ${lookup(VARIANTS, toast.type) ?? 'info'}`} data-test-toast="" data-test-toast-type={toast.type}>
          <p className="wu-toast-title">{toast.message}</p>
          <button
            type="button"
            className="wu-toast-close"
            aria-label="Dismiss"
            data-test-toast-dismiss=""
            onClick={(event) => {
              const region = event.currentTarget.closest('.wu-toast-region')!;
              notifications.remove(toast.id);
              // The removed button takes focus with it, so a keyboard dismiss leaves the region
              if (!region.matches(':hover')) notifications.unpause();
            }}
          />
        </div>
      ))}
    </div>
  );
}), { displayName: 'ToastRegion' });
