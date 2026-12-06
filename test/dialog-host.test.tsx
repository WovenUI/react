import { act, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { DialogHost } from '../src/components/dialog-host';
import { deferred, renderWithServices } from './helpers';

const HOST = '[data-test-wu-dialog-host]';
const CONFIRM = '[data-test-wu-confirm-modal-confirm]';
const CANCEL = '[data-test-wu-confirm-modal-cancel]';
const host = () => document.querySelector<HTMLDialogElement>(HOST);
const el = (selector: string) => document.querySelector<HTMLButtonElement>(selector)!;

describe('DialogHost', () => {
  test('it renders nothing while no dialog is open', () => {
    const { services } = renderWithServices(<DialogHost />);

    expect(host()).toBeNull();
    expect(services.dialogs.isOpen).toBe(false);
  });

  test('confirm() opens a confirm modal with every option passed through', () => {
    const { services } = renderWithServices(<DialogHost />);

    act(() => {
      void services.dialogs.confirm({
        title: 'Delete vendor',
        subtitle: 'Acme Plumbing',
        message: 'This cannot be undone.',
        confirmText: 'Delete',
        cancelText: 'Keep',
        confirmVariant: 'danger',
      });
    });

    expect(host()!.open, 'the dialog is open').toBe(true);
    expect(host()!.getAttribute('role')).toBe('alertdialog');
    expect(host()!.classList.contains('danger'), 'confirmVariant reaches the modal').toBe(true);
    expect(el('[data-test-wu-modal-title]').textContent).toBe('Delete vendor');
    expect(el('[data-test-wu-confirm-modal-subject]').textContent).toBe('Acme Plumbing');
    expect(el('[data-test-wu-confirm-modal-message]').textContent).toBe('This cannot be undone.');
    expect(el(CONFIRM).textContent).toBe('Delete');
    expect(el(CANCEL).textContent).toBe('Keep');
  });

  test('confirming resolves true and closes the dialog', async () => {
    const { services } = renderWithServices(<DialogHost />);

    let result!: Promise<boolean>;
    act(() => {
      result = services.dialogs.confirm({ title: 'Publish?' });
    });
    await act(async () => fireEvent.click(el(CONFIRM)));

    expect(await result).toBe(true);
    expect(host()).toBeNull();
    expect(services.dialogs.isOpen).toBe(false);
  });

  test('cancel resolves false and closes the dialog', async () => {
    const { services } = renderWithServices(<DialogHost />);

    let result!: Promise<boolean>;
    act(() => {
      result = services.dialogs.confirm({ title: 'Publish?' });
    });
    act(() => fireEvent.click(el(CANCEL)));

    expect(await result).toBe(false);
    expect(host()).toBeNull();
  });

  test('Escape resolves false and closes the dialog', async () => {
    const { services } = renderWithServices(<DialogHost />);

    let result!: Promise<boolean>;
    act(() => {
      result = services.dialogs.confirm({ title: 'Publish?' });
    });
    act(() => fireEvent(host()!, new Event('cancel', { cancelable: true })));

    expect(await result).toBe(false);
    expect(host()).toBeNull();
  });

  test('a second confirm while one is open is rejected and the first stays open', async () => {
    const { services } = renderWithServices(<DialogHost />);

    let first!: Promise<boolean>;
    act(() => {
      first = services.dialogs.confirm({ title: 'First' });
    });

    await expect(services.dialogs.confirm({ title: 'Second' })).rejects.toThrow('A dialog is already open');
    expect(el('[data-test-wu-modal-title]').textContent).toBe('First');

    act(() => fireEvent.click(el(CANCEL)));
    expect(await first).toBe(false);
  });

  test('alert() shows a single OK button and resolves true', async () => {
    const { services } = renderWithServices(<DialogHost />);

    let result!: Promise<boolean>;
    act(() => {
      result = services.dialogs.alert({ title: 'Export ready', message: 'Your file is ready.' });
    });

    expect(document.querySelector(CANCEL), 'no cancel button').toBeNull();
    expect(el(CONFIRM).textContent).toBe('OK');
    expect(el('[data-test-wu-confirm-modal-message]').textContent).toBe('Your file is ready.');

    await act(async () => fireEvent.click(el(CONFIRM)));
    expect(await result).toBe(true);
    expect(host()).toBeNull();
  });

  test('alert() keeps a custom confirmText but never a cancel button', () => {
    const { services } = renderWithServices(<DialogHost />);

    act(() => {
      void services.dialogs.alert({ title: 'Done', confirmText: 'Got it', showCancel: true });
    });

    expect(el(CONFIRM).textContent).toBe('Got it');
    expect(document.querySelector(CANCEL)).toBeNull();
  });

  test('a pending onConfirm shows the busy state, blocks dismissal, then resolves true', async () => {
    const { services } = renderWithServices(<DialogHost />);
    const pending = deferred();

    let result!: Promise<boolean>;
    act(() => {
      result = services.dialogs.confirm({
        title: 'Delete',
        confirmText: 'Delete',
        confirmingText: 'Deleting...',
        onConfirm: () => pending.promise,
      });
    });
    act(() => fireEvent.click(el(CONFIRM)));

    expect(services.dialogs.isConfirming).toBe(true);
    expect(el(CONFIRM).textContent).toBe('Deleting...');
    expect(el(CONFIRM).getAttribute('aria-busy')).toBe('true');
    expect(el(CONFIRM).disabled).toBe(true);
    expect(el(CANCEL).disabled).toBe(true);

    act(() => fireEvent(host()!, new Event('cancel', { cancelable: true })));
    expect(host(), 'Escape is ignored while confirming').not.toBeNull();

    await act(async () => pending.resolve());
    await waitFor(() => expect(host()).toBeNull());

    expect(await result).toBe(true);
    expect(services.dialogs.isConfirming).toBe(false);
  });

  test('an onConfirm that throws keeps the dialog open and clears the busy state', async () => {
    const { services } = renderWithServices(<DialogHost />);
    const pending = deferred();
    let settledWith: boolean | 'pending' = 'pending';

    let result!: Promise<boolean>;
    act(() => {
      result = services.dialogs.confirm({ title: 'Delete', confirmText: 'Delete', onConfirm: () => pending.promise });
    });
    void result.then((value) => {
      settledWith = value;
    });
    act(() => fireEvent.click(el(CONFIRM)));
    expect(el(CONFIRM).disabled, 'busy while the handler runs').toBe(true);

    await act(async () => pending.reject(new Error('Server error')));
    await waitFor(() => expect(services.dialogs.isConfirming).toBe(false));

    expect(host(), 'the dialog stays open for retry').not.toBeNull();
    expect(el(CONFIRM).disabled).toBe(false);
    expect(el(CONFIRM).hasAttribute('aria-busy')).toBe(false);
    expect(el(CONFIRM).textContent).toBe('Delete');
    expect(el(CANCEL).disabled).toBe(false);
    expect(settledWith, 'the promise has not resolved').toBe('pending');

    act(() => fireEvent.click(el(CANCEL)));
    expect(await result, 'cancel after the failure resolves false').toBe(false);
  });
});
