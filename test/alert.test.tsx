import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Alert } from '../src/components/alert';

const ALERT = '[data-test-wu-alert]';
const CLOSE = '[data-test-wu-alert-close]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);

describe('Alert', () => {
  test('it renders the base alert with role alert', () => {
    render(<Alert title="Heads up" />);

    expect($(ALERT)!.className).toBe('wu-alert');
    expect($(ALERT)!.getAttribute('role')).toBe('alert');
  });

  test('each kit variant adds its modifier', () => {
    for (const variant of ['brand', 'success', 'warning', 'danger', 'info']) {
      const { unmount } = render(<Alert variant={variant} title="x" />);
      expect($(ALERT)!.className, `${variant} renders its modifier`).toBe(`wu-alert ${variant}`);
      unmount();
    }
  });

  test('secondary and unknown variants render the neutral alert', () => {
    for (const variant of ['secondary', 'primary', 'nope']) {
      const { unmount } = render(<Alert variant={variant} title="x" />);
      expect($(ALERT)!.className, `${variant} renders the default`).toBe('wu-alert');
      unmount();
    }
  });

  test('title and description render their parts', () => {
    render(<Alert title="Rent collected" description="AED 42,000 this week." />);

    expect($('[data-test-wu-alert-title]')!.textContent).toBe('Rent collected');
    expect($('[data-test-wu-alert-title]')!.className).toBe('wu-alert-title');
    expect($('[data-test-wu-alert-description]')!.textContent).toBe('AED 42,000 this week.');
    expect($(ALERT)!.hasAttribute('title'), 'title is not the native attribute').toBe(false);
  });

  test('without title or description neither part renders', () => {
    render(<Alert />);

    expect($('[data-test-wu-alert-title]')).toBeNull();
    expect($('[data-test-wu-alert-description]')).toBeNull();
  });

  test('children replace the title and description', () => {
    render(
      <Alert title="Ignored" description="Also ignored">
        <span data-test-custom="">Custom body</span>
      </Alert>,
    );

    expect($('[data-test-custom]')!.textContent).toBe('Custom body');
    expect($('[data-test-wu-alert-title]')).toBeNull();
    expect($('[data-test-wu-alert-description]')).toBeNull();
  });

  test('actions render in the actions row', () => {
    render(
      <Alert
        title="Cheque bounced"
        actions={
          <button type="button" data-test-action="">
            Contact
          </button>
        }
      />,
    );

    expect($('[data-test-wu-alert-actions]')!.className).toBe('wu-alert-actions');
    expect($('[data-test-wu-alert-actions] [data-test-action]')!.textContent).toBe('Contact');
    expect($('[data-test-wu-alert-title]')!.textContent, 'the title still renders beside actions').toBe('Cheque bounced');
  });

  test('no actions row without actions', () => {
    render(<Alert title="x" />);

    expect($('[data-test-wu-alert-actions]')).toBeNull();
  });

  test('closable renders the dismiss button as the last child', () => {
    render(<Alert title="x" closable />);

    expect($(CLOSE)!.className).toBe('wu-alert-close');
    expect($(CLOSE)!.getAttribute('aria-label')).toBe('Dismiss alert');
    expect($(CLOSE)!.getAttribute('type')).toBe('button');
    expect($(ALERT)!.lastElementChild).toBe($(CLOSE));
  });

  test('no dismiss button without closable', () => {
    render(<Alert title="x" />);

    expect($(CLOSE)).toBeNull();
  });

  test('the dismiss button calls onClose with the click event and does not hide the alert', () => {
    const onClose = vi.fn();
    render(<Alert title="x" closable onClose={onClose} />);

    fireEvent.click($(CLOSE)!);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose.mock.calls[0]).toHaveLength(1);
    expect(onClose.mock.calls[0]![0].type).toBe('click');
    expect($(ALERT), 'the caller decides whether to hide it').not.toBeNull();
  });

  test('the dismiss button without onClose does not throw', () => {
    render(<Alert title="x" closable />);
    fireEvent.click($(CLOSE)!);

    expect($(ALERT)).not.toBeNull();
  });

  test('rest props land on the root and a role passed in overrides alert', () => {
    render(<Alert title="x" role="status" className="extra" data-test-x="" />);

    expect($(ALERT)!.className).toBe('wu-alert extra');
    expect($(ALERT)!.hasAttribute('data-test-x')).toBe(true);
    expect($(ALERT)!.getAttribute('role')).toBe('status');
  });

  test('a ref reaches the wu-alert element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Alert title="x" ref={ref} />);

    expect(ref.current).toBe($(ALERT));
  });
});
