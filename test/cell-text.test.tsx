import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { CellText } from '../src/components/cell-text';

const EMPTY_VALUES = [null, undefined, ''];
const text = () => document.querySelector<HTMLElement>('[data-test-wu-cell-text]');

describe('CellText', () => {
  test('shows the value as regular text with a title', () => {
    render(<CellText value="ada@example.com" row={{ id: '1' }} column={{ name: 'Email' }} className="mine" data-test-own="" />);

    expect(text()!.textContent).toBe('ada@example.com');
    expect(text()!.className).toBe('text-regular mine');
    expect(text()!.getAttribute('title')).toBe('ada@example.com');
    expect(text()!.hasAttribute('data-test-own')).toBe(true);
  });

  test('zero and false are values', () => {
    const { rerender } = render(<CellText value={0} />);
    expect(text()!.textContent).toBe('0');

    rerender(<CellText value={false} />);
    expect(text()!.textContent).toBe('false');
  });

  test('an empty value renders CellEmpty', () => {
    for (const value of EMPTY_VALUES) {
      const { unmount } = render(<CellText value={value} />);
      expect(document.querySelector('[data-test-wu-cell-empty]')!.textContent, `empty: ${value}`).toBe('-');
      expect(text()).toBeNull();
      unmount();
    }
  });
});
