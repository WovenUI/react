import { act, render } from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { WovenProvider } from '../src/components/woven-provider';
import { renderWithServices } from './helpers';

describe('WovenProvider', () => {
  test('it renders the children, then the hosts in mold order', () => {
    render(
      <WovenProvider>
        <main data-test-app="">App</main>
      </WovenProvider>,
    );

    const order = Array.from(document.querySelectorAll('[data-test-app], [data-test-wu-toast-region], [data-test-wu-layer]'));
    expect(order.map((el) => el.getAttribute('class') ?? el.tagName)).toEqual(['MAIN', 'wu-toast-region', 'wu-layer']);
    expect(document.querySelector('[data-test-wu-dialog-host]'), 'DialogHost renders nothing while closed').toBeNull();
    expect(document.querySelector('.wu-tooltip'), 'TooltipHost renders nothing while hidden').toBeNull();
  });

  test('the hosts are live: a toast and a dialog render without any other markup', () => {
    const { services } = renderWithServices(null, { hosts: true });

    act(() => {
      services.notifications.info('Hello', 0);
      void services.dialogs.alert({ title: 'Done' });
    });

    expect(document.querySelector('[data-test-toast]')!.textContent).toContain('Hello');
    expect(document.querySelector('[data-test-wu-dialog-host]')).not.toBeNull();
    expect(services.layer.host, 'LayerHost registered').toBe(document.querySelector('[data-test-wu-layer]'));
  });

  test('hosts false renders only the children', () => {
    render(
      <WovenProvider hosts={false}>
        <p data-test-app="">App</p>
      </WovenProvider>,
    );

    expect(document.querySelector('[data-test-app]')).not.toBeNull();
    expect(document.querySelector('[data-test-wu-toast-region]')).toBeNull();
    expect(document.querySelector('[data-test-wu-layer]')).toBeNull();
  });

  test('each provider holds its own services', () => {
    const a = renderWithServices(null);
    const b = renderWithServices(null);

    expect(a.services.dialogs).not.toBe(b.services.dialogs);
  });

  test('unmounting cancels toast timers and hides the tooltip', () => {
    vi.useFakeTimers();
    const { services, unmount } = renderWithServices(null);
    act(() => {
      services.notifications.info('Pending', 1000);
    });

    unmount();
    expect(vi.getTimerCount()).toBe(0);
    expect(services.tooltip.isVisible).toBe(false);
    vi.useRealTimers();
  });

  test('it survives StrictMode remounting', () => {
    render(
      <StrictMode>
        <WovenProvider>
          <p>App</p>
        </WovenProvider>
      </StrictMode>,
    );

    expect(document.querySelectorAll('[data-test-wu-layer]')).toHaveLength(1);
    expect(document.querySelectorAll('body > .wu-layer'), 'no fallback layer leaks').toHaveLength(0);
  });
});
