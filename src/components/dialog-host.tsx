'use client';

import { useDialogs } from '../services/dialogs';
import { ConfirmModal } from './confirm-modal';

/**
 * @component DialogHost
 * Renders the confirm and alert dialogs opened through `useDialogs`.
 *
 * `WovenProvider` mounts it after the app content; mount it yourself only with `hosts={false}`.
 * While `current` is set it renders one `ConfirmModal` from the dialog options and wires its close
 * and confirm to the service; with no open dialog it renders nothing. One dialog at a time: a
 * second `confirm()` while one is open rejects. It takes no props.
 *
 * @renders wu-modal
 * @example tsx
 *   <WovenProvider hosts={false}>
 *     <App />
 *     <ToastRegion />
 *     <LayerHost />
 *     <TooltipHost />
 *     <DialogHost />
 *   </WovenProvider>
 * @example tsx
 *   const confirmed = await dialogs.confirm({
 *     title: 'Delete contact',
 *     message: 'This cannot be undone.',
 *     confirmText: 'Delete',
 *     confirmVariant: 'danger',
 *   });
 * @since 1.0.0
 */
export function DialogHost() {
  const dialogs = useDialogs();
  const current = dialogs.current;
  if (!current) return null;

  return (
    <ConfirmModal
      open
      title={current.title}
      subtitle={current.subtitle}
      message={current.message}
      confirmText={current.confirmText}
      cancelText={current.cancelText}
      confirmingText={current.confirmingText}
      confirmVariant={current.confirmVariant}
      showCancel={current.showCancel}
      isConfirming={dialogs.isConfirming}
      onClose={dialogs.handleClose}
      onConfirm={dialogs.handleConfirm}
      data-test-wu-dialog-host=""
    />
  );
}
