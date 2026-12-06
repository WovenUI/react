import { render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test } from 'vitest';
import { Progress } from '../src/components/progress';

const BAR = '[data-test-wu-progress]';
const LABEL = '[data-test-wu-progress-label]';
const bar = () => document.querySelector<HTMLProgressElement>(BAR)!;
const label = () => document.querySelector<HTMLLabelElement>(LABEL)!;

describe('Progress', () => {
  test('it renders a native progress with max 100', () => {
    render(<Progress value={35} />);

    expect(bar().tagName).toBe('PROGRESS');
    expect(bar().className).toBe('wu-progress');
    expect(bar().getAttribute('max')).toBe('100');
    expect(bar().getAttribute('value')).toBe('35');
  });

  test('a missing value renders 0', () => {
    render(<Progress />);

    expect(bar().getAttribute('value')).toBe('0');
  });

  test('the value is clamped to 0 through 100', () => {
    for (const [input, expected] of [
      [150, '100'],
      [-5, '0'],
      [100, '100'],
      [0, '0'],
    ] as const) {
      const { unmount } = render(<Progress value={input} />);
      expect(bar().getAttribute('value'), `${input} renders ${expected}`).toBe(expected);
      unmount();
    }
  });

  test('numeric strings are read as numbers and other input renders 0', () => {
    const { rerender } = render(<Progress value="42" />);
    expect(bar().getAttribute('value')).toBe('42');

    rerender(<Progress value="abc" />);
    expect(bar().getAttribute('value')).toBe('0');
  });

  test('indeterminate omits the value attribute', () => {
    render(<Progress indeterminate value={50} />);

    expect(bar().hasAttribute('value')).toBe(false);
    expect(bar().getAttribute('max')).toBe('100');
    expect(bar().position, 'the native bar is indeterminate').toBe(-1);
  });

  test('indeterminate false keeps the value', () => {
    render(<Progress indeterminate={false} value={50} />);

    expect(bar().getAttribute('value')).toBe('50');
  });

  test('role variants add their kit modifier', () => {
    for (const variant of ['success', 'danger', 'warning', 'info']) {
      const { unmount } = render(<Progress variant={variant} value={10} />);
      expect(bar().className, `${variant} renders its modifier`).toBe(`wu-progress ${variant}`);
      unmount();
    }
  });

  test('brand, secondary and unknown variants render the default fill', () => {
    for (const variant of ['brand', 'secondary', 'primary']) {
      const { unmount } = render(<Progress variant={variant} value={10} />);
      expect(bar().className, `${variant} renders the default`).toBe('wu-progress');
      unmount();
    }
  });

  test('sizes fold into sm and lg, and md or unknown render the default', () => {
    const cases = { xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' };
    for (const [size, modifier] of Object.entries(cases)) {
      const { unmount } = render(<Progress size={size} value={10} />);
      expect(bar().className, `${size} renders ${modifier}`).toBe(`wu-progress ${modifier}`);
      unmount();
    }
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<Progress size={size} value={10} />);
      expect(bar().className, `${size} renders the default`).toBe('wu-progress');
      unmount();
    }
  });

  test('variant and size combine', () => {
    render(<Progress variant="danger" size="lg" value={10} />);

    expect(bar().className).toBe('wu-progress danger lg');
  });

  test('no label renders without showText', () => {
    render(<Progress value={10} label="Ignored" />);

    expect(document.querySelector(LABEL)).toBeNull();
  });

  test('showText renders the clamped value as a label linked to the bar', () => {
    render(<Progress value={120} showText />);

    expect(label().tagName).toBe('LABEL');
    expect(label().className).toBe('wu-progress-label');
    expect(label().textContent).toBe('100%');
    expect(bar().id).toBeTruthy();
    expect(label().getAttribute('for')).toBe(bar().id);
    expect(bar().labels[0], 'the label names the bar').toBe(label());
  });

  test('label replaces the percent text', () => {
    render(<Progress value={35} showText label="7 of 20 units" />);

    expect(label().textContent).toBe('7 of 20 units');
  });

  test('an indeterminate bar keeps its label link', () => {
    render(<Progress indeterminate showText label="Loading" />);

    expect(label().getAttribute('for')).toBe(bar().id);
  });

  test('each instance gets its own id', () => {
    render(
      <>
        <Progress value={1} showText />
        <Progress value={2} showText />
      </>,
    );

    const [a, b] = document.querySelectorAll(BAR);
    expect(a!.id).not.toBe(b!.id);
  });

  test('rest props land on the progress, not the label', () => {
    render(<Progress value={10} showText className="custom" data-test-x="1" aria-label="Upload" />);

    expect(bar().className).toBe('wu-progress custom');
    expect(bar().getAttribute('data-test-x')).toBe('1');
    expect(bar().getAttribute('aria-label')).toBe('Upload');
    expect(label().classList.contains('custom')).toBe(false);
    expect(label().hasAttribute('data-test-x')).toBe(false);
  });

  test('a ref reaches the progress, not the label', () => {
    const ref = createRef<HTMLProgressElement>();
    render(<Progress value={10} showText ref={ref} />);

    expect(ref.current).toBe(bar());
  });

  test('rest props also land on an indeterminate progress', () => {
    render(<Progress indeterminate className="custom" data-test-x="1" />);

    expect(bar().className).toBe('wu-progress custom');
    expect(bar().getAttribute('data-test-x')).toBe('1');
  });
});
