import { act, fireEvent } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { ToastRegion } from '../src/components/toast-region';
import { renderWithServices } from './helpers';

const region = () => document.querySelector<HTMLElement>('[data-test-wu-toast-region]')!;
const toasts = () => document.querySelectorAll('[data-test-toast]');

describe('ToastRegion', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('renders the toast region as a polite log', () => {
    renderWithServices(<ToastRegion />);

    expect(region().getAttribute('class')).toBe('wu-toast-region');
    expect(region().getAttribute('role')).toBe('log');
    expect(region().getAttribute('aria-live')).toBe('polite');
  });

  test('shows toasts from useNotifications', () => {
    const { services } = renderWithServices(<ToastRegion />);
    act(() => {
      services.notifications.success('Task complete!', 0);
      services.notifications.error('Something failed', 0);
    });

    expect(toasts()).toHaveLength(2);
    expect(document.querySelector('[data-test-toast] .wu-toast-title')!.textContent).toBe('Task complete!');
  });

  test('maps service types onto kit variants', () => {
    const { services } = renderWithServices(<ToastRegion />);
    act(() => {
      services.notifications.error('Something failed', 0);
      services.notifications.success('Done', 0);
      services.notifications.warning('Careful', 0);
      services.notifications.info('Heads up', 0);
      services.notifications.add('Odd', 'mystery', 0);
      services.notifications.add('Inherited', 'toString', 0);
    });

    const classOf = (type: string) => document.querySelector(`[data-test-toast-type="${type}"]`)!.getAttribute('class');
    expect(classOf('error')).toBe('wu-toast danger');
    expect(classOf('success')).toBe('wu-toast success');
    expect(classOf('warning')).toBe('wu-toast warning');
    expect(classOf('info')).toBe('wu-toast info');
    expect(classOf('mystery'), 'unknown types render info').toBe('wu-toast info');
    expect(classOf('toString'), 'inherited names render info').toBe('wu-toast info');
  });

  test('dismisses a toast', () => {
    const { services } = renderWithServices(<ToastRegion />);
    act(() => {
      services.notifications.info('Heads up', 0);
    });
    expect(toasts()).toHaveLength(1);

    const dismiss = document.querySelector('[data-test-toast-dismiss]')!;
    expect(dismiss.getAttribute('class')).toBe('wu-toast-close');
    expect(dismiss.getAttribute('aria-label')).toBe('Dismiss');
    fireEvent.click(dismiss);

    expect(toasts()).toHaveLength(0);
  });

  test('applies a position modifier; bottom-end and unknown values add none', () => {
    for (const position of ['top-start', 'top-end', 'bottom-start']) {
      const { unmount } = renderWithServices(<ToastRegion position={position} />);
      expect(region().getAttribute('class')).toBe(`wu-toast-region ${position}`);
      unmount();
    }
    for (const position of ['bottom-end', 'middle']) {
      const { unmount } = renderWithServices(<ToastRegion position={position} />);
      expect(region().getAttribute('class')).toBe('wu-toast-region');
      unmount();
    }
  });

  test('shows no toasts when the service is empty', () => {
    renderWithServices(<ToastRegion />);
    expect(toasts()).toHaveLength(0);
  });

  test('rest props land on the region', () => {
    renderWithServices(<ToastRegion className="custom" data-test-x="1" />);

    expect(region().getAttribute('class')).toBe('wu-toast-region custom');
    expect(region().getAttribute('data-test-x')).toBe('1');
  });

  test('a ref reaches the region', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithServices(<ToastRegion ref={ref} />);

    expect(ref.current).toBe(region());
  });

  test('pauses the timers while the pointer is in the region', () => {
    vi.useFakeTimers();
    const { services } = renderWithServices(<ToastRegion />);
    act(() => {
      services.notifications.success('Saved', 1000);
    });

    fireEvent.mouseEnter(region());
    act(() => vi.advanceTimersByTime(5000));
    expect(toasts(), 'kept while hovered').toHaveLength(1);

    fireEvent.mouseLeave(region());
    act(() => vi.advanceTimersByTime(1000));
    expect(toasts(), 'gone after the pointer leaves').toHaveLength(0);
  });

  test('pauses the timers while focus is in the region', () => {
    vi.useFakeTimers();
    const { services } = renderWithServices(<ToastRegion />);
    act(() => {
      services.notifications.success('Saved', 1000);
    });
    const dismiss = document.querySelector<HTMLElement>('[data-test-toast-dismiss]')!;

    act(() => dismiss.focus());
    fireEvent.mouseLeave(region());
    act(() => vi.advanceTimersByTime(5000));
    expect(toasts(), 'kept while focused, even when the pointer leaves').toHaveLength(1);

    act(() => dismiss.blur());
    act(() => vi.advanceTimersByTime(1000));
    expect(toasts(), 'gone after focus leaves').toHaveLength(0);
  });

  test('dismissing a toast resumes the other timers', () => {
    vi.useFakeTimers();
    const { services } = renderWithServices(<ToastRegion />);
    act(() => {
      services.notifications.info('Heads up', 0);
      services.notifications.success('Saved', 1000);
    });

    fireEvent.mouseEnter(region());
    fireEvent.click(document.querySelector('[data-test-toast-type="info"] [data-test-toast-dismiss]')!);
    act(() => vi.advanceTimersByTime(1000));

    expect(toasts()).toHaveLength(0);
  });

  test('caller pointer and focus handlers still run', () => {
    const calls: string[] = [];
    renderWithServices(
      <ToastRegion
        onMouseEnter={() => calls.push('enter')}
        onMouseLeave={() => calls.push('leave')}
        onFocus={() => calls.push('focus')}
        onBlur={() => calls.push('blur')}
      />,
    );

    fireEvent.mouseEnter(region());
    fireEvent.mouseLeave(region());
    fireEvent.focus(region());
    fireEvent.blur(region());

    expect(calls).toEqual(['enter', 'leave', 'focus', 'blur']);
  });
});
