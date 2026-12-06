import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { CellMuted } from '../src/components/cell-muted';

const EMPTY_VALUES = [null, undefined, ''];
const muted = () => document.querySelector<HTMLElement>('[data-test-wu-cell-muted]');

describe('CellMuted', () => {
  test('shows the value as muted text with a title', () => {
    render(<CellMuted value="Note" row={{ id: '1' }} column={{ name: 'Note' }} className="mine" />);

    expect(muted()!.textContent).toBe('Note');
    expect(muted()!.className).toBe('text-muted mine');
    expect(muted()!.getAttribute('title')).toBe('Note');
  });

  test('an empty value renders CellEmpty', () => {
    for (const value of EMPTY_VALUES) {
      const { unmount } = render(<CellMuted value={value} />);
      expect(document.querySelector('[data-test-wu-cell-empty]')!.textContent, `empty: ${value}`).toBe('-');
      expect(muted()).toBeNull();
      unmount();
    }
  });
});
