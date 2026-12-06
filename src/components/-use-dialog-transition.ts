'use client';

import { useEffect, useRef, type RefObject } from 'react';

export interface DialogTransitionOptions {
  onOpen?: () => void;
  onVisible?: () => void;
  onHide?: () => void;
  onHidden?: () => void;
  durationFrom?: () => Element | null | undefined;
}

// Port of the Ember `dialog-transition` modifier. Sequences the enter and leave of a dialog from
// an `open` flag, so the kit transition plays both ways. Each run cancels the steps still pending
// from the previous one. A false flag on first render also runs the leave steps.
export function useDialogTransition(marker: RefObject<HTMLElement | null>, open: boolean, options: DialogTransitionOptions): void {
  const latest = useRef(options);
  latest.current = options;

  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const run = (task: () => void, delay: number) => {
      const timer = setTimeout(() => {
        timers.delete(timer);
        task();
      }, delay);
      timers.add(timer);
    };

    if (open) {
      run(() => {
        latest.current.onOpen?.();
        // Runs after the mount has rendered.
        run(() => {
          // Forces a style flush, so the closed position is the transition's start point.
          void marker.current?.offsetWidth;
          latest.current.onVisible?.();
        }, 0);
      }, 0);
    } else {
      run(() => {
        latest.current.onHide?.();
        const from = latest.current.durationFrom?.();
        const target = from?.isConnected ? from : marker.current;
        const duration = target ? parseFloat(getComputedStyle(target).transitionDuration) || 0 : 0;
        run(() => latest.current.onHidden?.(), duration * 1000);
      }, 0);
    }

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, [marker, open]);
}
