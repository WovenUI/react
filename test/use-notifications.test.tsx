import { render } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { NotificationsService, useNotifications } from '../src/services/notifications';
import { allowConsoleError } from './setup';

function Probe() {
  useNotifications();
  return null;
}

describe('useNotifications', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('add queues a toast with an id, message and type, oldest first', () => {
    const service = new NotificationsService();
    const a = service.add('One', 'info', 0);
    const b = service.add('Two', undefined, 0);

    expect(b).toBe(a + 1);
    expect(service.toasts).toEqual([
      { id: a, message: 'One', type: 'info' },
      { id: b, message: 'Two', type: 'info' },
    ]);
  });

  test('the type shortcuts queue their type', () => {
    const service = new NotificationsService();
    service.success('s', 0);
    service.info('i', 0);
    service.warning('w', 0);
    service.error('e');

    expect(service.toasts.map((t) => t.type)).toEqual(['success', 'info', 'warning', 'error']);
  });

  test('a toast with a duration removes itself; error is sticky by default', () => {
    vi.useFakeTimers();
    const service = new NotificationsService();
    service.success('Saved');
    service.error('Failed');

    vi.advanceTimersByTime(3999);
    expect(service.toasts).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(service.toasts.map((t) => t.message)).toEqual(['Failed']);
  });

  test('remove dismisses one toast and clear dismisses all', () => {
    const service = new NotificationsService();
    const id = service.add('One', 'info', 0);
    service.add('Two', 'info', 0);

    service.remove(id);
    expect(service.toasts.map((t) => t.message)).toEqual(['Two']);
    service.clear();
    expect(service.toasts).toEqual([]);
  });

  test('destroy cancels pending timers', () => {
    vi.useFakeTimers();
    const service = new NotificationsService();
    service.info('Pending', 1000);

    service.destroy();
    vi.advanceTimersByTime(1000);

    expect(service.toasts).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  test('pause keeps the time left and unpause restarts it', () => {
    vi.useFakeTimers();
    const service = new NotificationsService();
    service.success('Saved', 1000);

    vi.advanceTimersByTime(600);
    service.pause();
    vi.advanceTimersByTime(5000);
    expect(service.toasts).toHaveLength(1);

    service.unpause();
    vi.advanceTimersByTime(399);
    expect(service.toasts).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(service.toasts).toHaveLength(0);
  });

  test('a toast added while paused waits for unpause', () => {
    vi.useFakeTimers();
    const service = new NotificationsService();
    service.pause();
    service.pause();
    service.info('Pending', 1000);
    vi.advanceTimersByTime(5000);
    expect(service.toasts).toHaveLength(1);

    service.unpause();
    service.unpause();
    vi.advanceTimersByTime(1000);
    expect(service.toasts).toHaveLength(0);
  });

  test('remove and clear drop paused timers', () => {
    vi.useFakeTimers();
    const service = new NotificationsService();
    const id = service.info('One', 1000);
    service.pause();
    service.remove(id);
    service.info('Two', 1000);
    service.clear();
    service.unpause();

    expect(vi.getTimerCount()).toBe(0);
  });

  test('outside a WovenProvider the hook throws a clear error', () => {
    // React 18 logs the thrown error; React 19 does not.
    allowConsoleError(/The above error occurred in the <Probe> component/);
    expect(() => render(<Probe />)).toThrow('useNotifications() needs a <WovenProvider> above it');
  });
});
