'use client';

import { Store } from './-store';
import { useService } from './-context';

export interface DialogOptions {
  title?: string;
  subtitle?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  confirmingText?: string;
  confirmVariant?: string;
  showCancel?: boolean;
  onConfirm?: () => unknown;
}

interface OpenDialog extends DialogOptions {
  resolve: (confirmed: boolean) => void;
}

// Only one dialog at a time; a second call while one is open is rejected, not queued.
export class DialogsService extends Store {
  current: OpenDialog | null = null;
  isConfirming = false;

  get isOpen(): boolean {
    return this.current !== null;
  }

  // onConfirm throwing keeps the dialog open for retry; resolves true or false, never rejects.
  confirm(options: DialogOptions = {}): Promise<boolean> {
    if (this.isOpen) {
      return Promise.reject(new Error('A dialog is already open'));
    }

    return new Promise((resolve) => {
      this.current = { ...options, resolve };
      this.notify();
    });
  }

  alert(options: DialogOptions = {}): Promise<boolean> {
    return this.confirm({ confirmText: 'OK', ...options, showCancel: false });
  }

  // Bound, so the host passes them straight through as callbacks.
  handleConfirm = async (): Promise<void> => {
    const dialog = this.current;
    if (!dialog || this.isConfirming) {
      return;
    }

    if (dialog.onConfirm) {
      this.isConfirming = true;
      this.notify();
      try {
        await dialog.onConfirm();
      } catch {
        // Stay open for retry or cancel; closing here undercuts the caller's own error toast.
        this.isConfirming = false;
        this.notify();
        return;
      }
      this.isConfirming = false;
    }

    this.current = null;
    this.notify();
    dialog.resolve(true);
  };

  handleClose = (): void => {
    const dialog = this.current;
    if (!dialog || this.isConfirming) {
      return;
    }

    this.current = null;
    this.notify();
    dialog.resolve(false);
  };
}

/**
 * @service useDialogs
 * Opens one confirm or alert dialog at a time from code and resolves with the answer.
 *
 * Returns the `DialogsService` of the nearest `WovenProvider` and re-renders the caller when it
 * changes. `DialogHost` renders the current dialog as `ConfirmModal`; the options use the same
 * names as its props: `title`, `subtitle`, `message`, `confirmText`, `cancelText`,
 * `confirmingText`, `confirmVariant`, `showCancel`, plus `onConfirm`. A call while a dialog is open
 * rejects instead of queuing. An `onConfirm` that returns a promise keeps the dialog open and busy
 * until it settles; a rejection or a throw keeps it open for a retry or cancel, and the call still
 * never rejects. Close and confirm are ignored while busy. Throws outside a `WovenProvider`.
 *
 * @method confirm (options = {}) => Promise<boolean> - Opens a confirm dialog; resolves true on confirm, false on dismiss; rejects when a dialog is already open
 * @method alert (options = {}) => Promise<boolean> - `confirm` with `confirmText` "OK" unless given, and no cancel button
 * @method handleConfirm () - Runs `onConfirm`, then closes and resolves true; bound, passed by the host as the confirm callback
 * @method handleClose () - Closes and resolves false; bound, passed by the host as the close callback
 * @state current - Options of the open dialog; null when closed
 * @state isConfirming - True while `onConfirm` is pending
 * @state isOpen - True while a dialog is showing
 * @example tsx
 *   const dialogs = useDialogs();
 *   const confirmed = await dialogs.confirm({
 *     title: 'Archive unit?',
 *     message: 'Unit 1204 will leave the active list.',
 *     confirmText: 'Archive',
 *   });
 * @example tsx
 *   const deleted = await dialogs.confirm({
 *     title: 'Delete vendor',
 *     confirmText: 'Delete',
 *     confirmingText: 'Deleting...',
 *     confirmVariant: 'danger',
 *     onConfirm: () => api.delete(vendor),
 *   });
 * @example tsx
 *   await dialogs.alert({ title: 'Export ready', message: 'The CSV has been sent.' });
 * @since 1.0.0
 */
export function useDialogs(): DialogsService {
  return useService('dialogs', 'useDialogs');
}
