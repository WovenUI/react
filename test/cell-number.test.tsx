import { render } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { CellNumber } from '../src/components/cell-number';

const EMPTY_VALUES = [null, undefined, '', 'abc', Infinity];
const number = () => document.querySelector<HTMLElement>('[data-test-wu-cell-number]');

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CellNumber', () => {
  test('groups a whole number for the locale', () => {
    render(<CellNumber value={1234.6} locale="en-US" row={{ id: '1' }} className="mine" />);

    expect(number()!.textContent).toBe('1,235');
    expect(number()!.className).toBe('text-regular mine');
  });

  test('zero and numeric strings are values', () => {
    const { rerender } = render(<CellNumber value={0} locale="en-US" />);
    expect(number()!.textContent, 'zero is a value').toBe('0');

    rerender(<CellNumber value="5000" locale="de-DE" />);
    expect(number()!.textContent).toBe('5.000');
  });

  test('the locale comes from cellArgs, then the browser language', () => {
    const { rerender } = render(<CellNumber value={5000} column={{ cellArgs: { locale: 'de-DE' } }} />);
    expect(number()!.textContent).toBe('5.000');

    rerender(<CellNumber value={5000} locale="en-US" column={{ cellArgs: { locale: 'de-DE' } }} />);
    expect(number()!.textContent, 'locale wins').toBe('5,000');

    vi.stubGlobal('navigator', { language: 'de-DE' });
    rerender(<CellNumber value={6000} />);
    expect(number()!.textContent).toBe('6.000');

    vi.stubGlobal('navigator', undefined);
    rerender(<CellNumber value={7} />);
    expect(number()!.textContent, 'no navigator, as on a server').toBe('7');
  });

  test('an empty or non-numeric value renders CellEmpty', () => {
    for (const value of EMPTY_VALUES) {
      const { unmount } = render(<CellNumber value={value as number} />);
      expect(document.querySelector('[data-test-wu-cell-empty]')!.textContent, `empty: ${value}`).toBe('-');
      expect(number()).toBeNull();
      unmount();
    }
  });
});
