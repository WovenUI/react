import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { CellTag } from '../src/components/cell-tag';

const EMPTY_VALUES = [null, undefined, ''];
const tag = () => document.querySelector<HTMLElement>('[data-test-wu-cell-tag]');

describe('CellTag', () => {
  test('shows the label in a kit tag, cut with an ellipsis', () => {
    render(<CellTag label="Active" variant="success" row={{ id: '1' }} className="mine" />);

    expect(tag()!.textContent).toBe('Active');
    expect(tag()!.className).toBe('wu-tag success max-w-full mine');
    expect(document.querySelector('[data-test-wu-cell-tag] .overflow-label')!.getAttribute('title')).toBe('Active');
  });

  test('the value is the text without label; the variant comes from cellArgs; unknown words render the default tag', () => {
    const { rerender } = render(<CellTag value="Paid" column={{ cellArgs: { variant: 'info' } }} />);
    expect(tag()!.textContent).toBe('Paid');
    expect(tag()!.className).toBe('wu-tag info max-w-full');

    rerender(<CellTag value="Paid" variant="danger" column={{ cellArgs: { variant: 'info' } }} />);
    expect(tag()!.className, 'variant wins').toBe('wu-tag danger max-w-full');

    rerender(<CellTag value="Paid" variant="primary" />);
    expect(tag()!.className).toBe('wu-tag max-w-full');
  });

  test('an empty label renders CellEmpty', () => {
    for (const value of EMPTY_VALUES) {
      const { unmount } = render(<CellTag label={value} />);
      expect(document.querySelector('[data-test-wu-cell-empty]')!.textContent, `empty: ${value}`).toBe('-');
      expect(tag()).toBeNull();
      unmount();
    }
  });
});
