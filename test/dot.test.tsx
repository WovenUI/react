import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Dot } from '../src/components/dot';

const dot = () => document.querySelector<HTMLElement>('[data-test-wu-dot]')!;

describe('Dot', () => {
  test('it renders an empty kit dot by default', () => {
    render(<Dot />);

    expect(dot().tagName).toBe('SPAN');
    expect(dot().className).toBe('wu-dot');
    expect(dot().textContent).toBe('');
  });

  test('each kit variant adds its modifier', () => {
    for (const variant of ['brand', 'success', 'warning', 'danger', 'info']) {
      const { unmount } = render(<Dot variant={variant} />);
      expect(dot().className, `${variant} renders its modifier`).toBe(`wu-dot ${variant}`);
      unmount();
    }
  });

  test('secondary and unknown variants render the default dot', () => {
    for (const variant of ['secondary', 'primary', 'nope', 'toString']) {
      const { unmount } = render(<Dot variant={variant} />);
      expect(dot().className, `${variant} renders the default`).toBe('wu-dot');
      unmount();
    }
  });

  test('pulse adds animated both ways', () => {
    const { rerender } = render(<Dot variant="success" pulse />);
    expect(dot().className).toBe('wu-dot success animated');

    rerender(<Dot variant="success" pulse={false} />);
    expect(dot().className).toBe('wu-dot success');
  });

  test('rest props land on the dot', () => {
    render(<Dot className="extra" aria-hidden="true" data-test-x="" />);

    expect(dot().className).toBe('wu-dot extra');
    expect(dot().hasAttribute('data-test-x')).toBe(true);
    expect(dot().getAttribute('aria-hidden')).toBe('true');
  });
});
