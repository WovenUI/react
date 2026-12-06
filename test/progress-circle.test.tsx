import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { ProgressCircle } from '../src/components/progress-circle';

const RING = '[data-test-wu-progress-circle]';
const LABEL = '[data-test-wu-progress-circle-label]';
const ring = () => document.querySelector<HTMLElement>(RING)!;
const ringValue = () => ring().style.getPropertyValue('--wu-progress-circle--Value').trim();

describe('ProgressCircle', () => {
  test('it renders a progressbar with its range', () => {
    render(<ProgressCircle value={75} />);

    expect(ring().className).toBe('wu-progress-circle');
    expect(ring().getAttribute('role')).toBe('progressbar');
    expect(ring().getAttribute('aria-valuenow')).toBe('75');
    expect(ring().getAttribute('aria-valuemin')).toBe('0');
    expect(ring().getAttribute('aria-valuemax')).toBe('100');
  });

  test('the value is written to the kit custom property', () => {
    render(<ProgressCircle value={42} />);

    expect(ringValue()).toBe('42');
  });

  test('a missing value renders 0', () => {
    render(<ProgressCircle />);

    expect(ring().getAttribute('aria-valuenow')).toBe('0');
    expect(ringValue()).toBe('0');
  });

  test('the value is clamped to 0 through 100', () => {
    for (const [input, expected] of [
      [140, '100'],
      [-20, '0'],
    ] as const) {
      const { unmount } = render(<ProgressCircle value={input} />);
      expect(ring().getAttribute('aria-valuenow'), `${input} renders ${expected}`).toBe(expected);
      expect(ringValue()).toBe(expected);
      unmount();
    }
  });

  test('numeric strings are read as numbers and other input renders 0', () => {
    const { rerender } = render(<ProgressCircle value="64" />);
    expect(ring().getAttribute('aria-valuenow')).toBe('64');

    rerender(<ProgressCircle value="lots" />);
    expect(ring().getAttribute('aria-valuenow')).toBe('0');
  });

  test('role variants add their kit modifier', () => {
    for (const variant of ['success', 'danger', 'warning', 'info']) {
      const { unmount } = render(<ProgressCircle variant={variant} value={10} />);
      expect(ring().className, `${variant} renders its modifier`).toBe(`wu-progress-circle ${variant}`);
      unmount();
    }
  });

  test('brand, secondary and unknown variants render the default ring', () => {
    for (const variant of ['brand', 'secondary', 'primary']) {
      const { unmount } = render(<ProgressCircle variant={variant} value={10} />);
      expect(ring().className, `${variant} renders the default`).toBe('wu-progress-circle');
      unmount();
    }
  });

  test('sizes fold into sm and lg, and md or unknown render the default', () => {
    const cases = { xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' };
    for (const [size, modifier] of Object.entries(cases)) {
      const { unmount } = render(<ProgressCircle size={size} value={10} />);
      expect(ring().className, `${size} renders ${modifier}`).toBe(`wu-progress-circle ${modifier}`);
      unmount();
    }
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<ProgressCircle size={size} value={10} />);
      expect(ring().className, `${size} renders the default`).toBe('wu-progress-circle');
      unmount();
    }
  });

  test('variant and size combine', () => {
    render(<ProgressCircle variant="success" size="sm" value={10} />);

    expect(ring().className).toBe('wu-progress-circle success sm');
  });

  test('showText renders the clamped value at the center', () => {
    render(<ProgressCircle value={130} showText />);

    const label = document.querySelector(`${RING} > ${LABEL}`)!;
    expect(label.className).toBe('wu-progress-circle-label');
    expect(label.textContent).toBe('100%');
  });

  test('no label renders without showText', () => {
    const { rerender } = render(<ProgressCircle value={30} />);
    expect(document.querySelector(LABEL)).toBeNull();

    rerender(<ProgressCircle value={30} showText={false} />);
    expect(document.querySelector(LABEL)).toBeNull();
  });

  test('rest props land on the ring', () => {
    render(<ProgressCircle value={10} className="custom" data-test-x="1" aria-label="Occupancy" />);

    expect(ring().className).toBe('wu-progress-circle custom');
    expect(ring().getAttribute('data-test-x')).toBe('1');
    expect(ring().getAttribute('aria-label')).toBe('Occupancy');
  });
});
