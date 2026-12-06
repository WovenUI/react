import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { TOOLTIP_ID, TooltipService, useTooltip } from '../src/services/tooltip';
import { TOOLTIP_ID as SERVER_TOOLTIP_ID } from '../src/utils/constants';
import { allowConsoleError } from './setup';

function Probe() {
  useTooltip();
  return null;
}

describe('useTooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  function trigger(attributes: Record<string, string>) {
    const button = document.createElement('button');
    for (const [name, value] of Object.entries(attributes)) button.setAttribute(name, value);
    document.body.append(button);
    return button;
  }

  test('show waits for the delay, then reads the trigger attributes', () => {
    const service = new TooltipService();
    const button = trigger({ 'data-tooltip': 'Hint', 'data-tooltip-position': ' Bottom-End ', 'data-tooltip-theme': 'dark' });

    service.show(button);
    expect(service.isVisible).toBe(false);
    expect(service.isCurrentTrigger(button), 'the pending trigger counts').toBe(true);
    vi.advanceTimersByTime(120);

    expect(service.isVisible).toBe(true);
    expect(service.content).toBe('Hint');
    expect(service.placement, 'trimmed and lowercased').toBe('bottom-end');
    expect(service.theme).toBe('dark');
    expect(service.target).toBe(button);
    expect(service.anchor).not.toBeNull();
    expect(button.getAttribute('aria-describedby')).toBe(TOOLTIP_ID);
  });

  test('data-tooltip-theme takes light or dark; anything else or no attribute is null', () => {
    const service = new TooltipService();
    const cases: Array<[Record<string, string>, string | null]> = [
      [{ 'data-tooltip': 'A', 'data-tooltip-theme': 'light' }, 'light'],
      [{ 'data-tooltip': 'B', 'data-tooltip-theme': 'dark' }, 'dark'],
      [{ 'data-tooltip': 'C', 'data-tooltip-theme': 'sepia' }, null],
      [{ 'data-tooltip': 'D' }, null],
    ];
    for (const [attributes, expected] of cases) {
      service.hide();
      service.show(trigger(attributes));
      vi.advanceTimersByTime(120);
      expect(service.theme, JSON.stringify(attributes)).toBe(expected);
    }
  });

  test('a missing or unknown position renders top', () => {
    const service = new TooltipService();
    service.show(trigger({ 'data-tooltip': 'A', 'data-tooltip-position': 'sideways' }));
    vi.advanceTimersByTime(120);
    expect(service.placement).toBe('top');

    service.hide();
    service.show(trigger({ 'data-tooltip': 'B' }));
    vi.advanceTimersByTime(120);
    expect(service.placement).toBe('top');
  });

  test('show ignores a missing trigger, one without text and the current trigger', () => {
    const service = new TooltipService();
    const listener = vi.fn();
    service.subscribe(listener);

    service.show(null);
    service.show(trigger({}));
    const button = trigger({ 'data-tooltip': 'Hint' });
    service.show(button);
    service.show(button);
    vi.advanceTimersByTime(120);

    expect(listener).toHaveBeenCalledTimes(1);
  });

  test('hide with nothing shown or pending does not notify', () => {
    const service = new TooltipService();
    const listener = vi.fn();
    service.subscribe(listener);

    service.hide();
    expect(listener).not.toHaveBeenCalled();
    expect(service.isCurrentTrigger(null)).toBe(false);
  });

  test('destroy hides the tooltip', () => {
    const service = new TooltipService();
    service.show(trigger({ 'data-tooltip': 'Hint' }));
    vi.advanceTimersByTime(120);

    service.destroy();

    expect(service.isVisible).toBe(false);
    expect(service.anchor).toBeNull();
    expect(service.target).toBeNull();
  });

  test('TOOLTIP_ID lives in the server-safe constants module and is re-exported here', () => {
    expect(SERVER_TOOLTIP_ID).toBe('wu-tooltip-active');
    expect(TOOLTIP_ID).toBe(SERVER_TOOLTIP_ID);
  });

  test('outside a WovenProvider the hook throws a clear error', () => {
    // React 18 logs the thrown error; React 19 does not.
    allowConsoleError(/The above error occurred in the <Probe> component/);
    expect(() => render(<Probe />)).toThrow('useTooltip() needs a <WovenProvider> above it');
  });
});
