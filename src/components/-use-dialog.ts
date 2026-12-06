'use client';

import { useContext, useLayoutEffect, useRef, type RefObject } from 'react';
import { WovenContext } from '../services/-context';
import { focusFirstControl, openDialog } from '../utils/dialog-focus';

export interface DialogOptions {
  onClose?: () => void;
  closeOnEsc?: boolean;
  closeOnBackdrop?: boolean;
}

// Port of the Ember `dialog` modifier. Drives a native <dialog> with showModal(): Escape through
// the `cancel` event, a click outside the box, focus trap and restore, scroll lock, and the
// dialog's own .wu-layer registration. Options are read at event time.
export function useDialog(ref: RefObject<HTMLDialogElement | null>, open: boolean, options: DialogOptions): void {
  const layer = useContext(WovenContext)?.layer;
  const latest = useRef(options);
  latest.current = options;

  useLayoutEffect(() => {
    const element = ref.current;
    if (!open || !element?.isConnected) return;

    let downOutside = false;
    // Before showModal(), so the trigger is what focus returns to.
    const release = openDialog(element);
    if (!element.open) element.showModal();
    const dialogLayer = element.querySelector<HTMLElement>(':scope > .wu-layer');
    if (dialogLayer) layer?.registerDialogLayer(element, dialogLayer);

    const requestClose = () => {
      if (latest.current.closeOnEsc === false) return;
      latest.current.onClose?.();
    };

    // The caller owns the open state, so the native close is always canceled.
    const onCancel = (event: Event) => {
      if (event.target !== element) return;
      event.preventDefault();
      requestClose();
    };

    // A repeated Escape without user activation closes the dialog uncancelably; reopen and ask the caller.
    // The event is queued, so one still open is a stale close from a cleanup that a re-run reopened.
    const onNativeClose = (event: Event) => {
      if (event.target !== element || element.open) return;
      if (element.isConnected) element.showModal();
      requestClose();
    };

    const isOutside = (event: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };

    // Both ends on the backdrop, so a text selection dragged out of the dialog does not close it.
    const onMousedown = (event: MouseEvent) => {
      downOutside = event.target === element && isOutside(event);
    };

    const onClick = (event: MouseEvent) => {
      const wasOutside = downOutside;
      downOutside = false;
      if (event.target !== element || !wasOutside) return;
      if (!isOutside(event)) return;
      if (latest.current.closeOnBackdrop === false) return;
      latest.current.onClose?.();
    };

    element.addEventListener('cancel', onCancel);
    element.addEventListener('close', onNativeClose);
    element.addEventListener('mousedown', onMousedown);
    element.addEventListener('click', onClick);
    const focusTask = setTimeout(() => focusFirstControl(element), 0);

    return () => {
      clearTimeout(focusTask);
      element.removeEventListener('cancel', onCancel);
      element.removeEventListener('close', onNativeClose);
      element.removeEventListener('mousedown', onMousedown);
      element.removeEventListener('click', onClick);
      layer?.unregisterDialogLayer(element);
      if (element.open) element.close();
      release();
    };
  }, [ref, open, layer]);
}
