import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { CellPerson } from '../src/components/cell-person';

const EMPTY_VALUES = [null, undefined, '', '   '];
const person = () => document.querySelector<HTMLElement>('[data-test-wu-cell-person]');

describe('CellPerson', () => {
  test('shows an extra small avatar with initials and the name', () => {
    render(<CellPerson name="Ada Lovelace" row={{ id: '1' }} column={{ name: 'Owner' }} className="mine" />);

    expect(person()!.textContent).toBe('ALAda Lovelace');
    expect(person()!.className).toBe('flex x-center gap-2 whitespace-nowrap text-regular mine');
    expect(document.querySelector('[data-test-wu-cell-person] .wu-avatar')!.classList.contains('sm')).toBe(true);
    expect(document.querySelector('[data-test-wu-avatar-initials]')!.textContent).toBe('AL');
    const name = document.querySelector('[data-test-wu-cell-person-name]')!;
    expect(name.textContent).toBe('Ada Lovelace');
    expect(name.className).toBe('overflow-label');
    expect(name.getAttribute('title')).toBe('Ada Lovelace');
  });

  test('initials win, the value is the name without name, and only two words count', () => {
    const { rerender } = render(<CellPerson name="Ada Lovelace" initials="X" />);
    expect(document.querySelector('[data-test-wu-avatar-initials]')!.textContent).toBe('X');

    rerender(<CellPerson value="  grace brewster hopper " />);
    expect(document.querySelector('[data-test-wu-avatar-initials]')!.textContent).toBe('GB');
    expect(document.querySelector('[data-test-wu-cell-person-name]')!.textContent).toBe('grace brewster hopper');
  });

  test('an empty name renders CellEmpty', () => {
    for (const value of EMPTY_VALUES) {
      const { unmount } = render(<CellPerson name={value} />);
      expect(document.querySelector('[data-test-wu-cell-empty]')!.textContent, `empty: ${value}`).toBe('-');
      expect(person()).toBeNull();
      unmount();
    }
  });
});
