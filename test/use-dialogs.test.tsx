import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { DialogsService, useDialogs } from '../src/services/dialogs';
import { allowConsoleError } from './setup';

function Probe() {
  useDialogs();
  return null;
}

describe('useDialogs', () => {
  test('confirm and close requests with no dialog open do nothing', async () => {
    const service = new DialogsService();

    await service.handleConfirm();
    service.handleClose();

    expect(service.current).toBeNull();
    expect(service.isConfirming).toBe(false);
  });

  test('while onConfirm is pending, a second confirm and a close are ignored', async () => {
    const service = new DialogsService();
    let calls = 0;
    let finish!: () => void;
    const result = service.confirm({
      title: 'Delete',
      onConfirm: () => {
        calls += 1;
        return new Promise<void>((resolve) => (finish = resolve));
      },
    });

    const first = service.handleConfirm();
    await service.handleConfirm();
    service.handleClose();
    expect(calls).toBe(1);
    expect(service.isOpen).toBe(true);

    finish();
    await first;
    expect(await result).toBe(true);
  });

  test('a synchronous onConfirm that throws keeps the dialog open', async () => {
    const service = new DialogsService();
    void service.confirm({
      onConfirm: () => {
        throw new Error('nope');
      },
    });

    await service.handleConfirm();

    expect(service.isOpen).toBe(true);
    expect(service.isConfirming).toBe(false);
  });

  test('a listener hears every change', () => {
    const service = new DialogsService();
    const before = service.getSnapshot();
    let heard = 0;
    const unsubscribe = service.subscribe(() => (heard += 1));

    void service.confirm({ title: 'Go' });
    service.handleClose();
    unsubscribe();
    void service.confirm({ title: 'Again' });

    expect(heard).toBe(2);
    expect(service.getSnapshot()).toBe(before + 3);
  });

  test('outside a WovenProvider the hook throws a clear error', () => {
    // React 18 logs the thrown error; React 19 does not.
    allowConsoleError(/The above error occurred in the <Probe> component/);
    expect(() => render(<Probe />)).toThrow('useDialogs() needs a <WovenProvider> above it');
  });
});
