import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { CellEmpty } from '../src/components/cell-empty';

const empty = () => document.querySelector<HTMLElement>('[data-test-wu-cell-empty]')!;

describe('CellEmpty', () => {
  test('renders a muted dash', () => {
    render(<CellEmpty />);

    expect(empty().tagName).toBe('SPAN');
    expect(empty().textContent).toBe('-');
    expect(empty().className).toBe('text-muted wu-table-empty');
  });

  test('rest props land on the span and className is appended', () => {
    render(<CellEmpty className="mine" title="No value" />);

    expect(empty().className).toBe('text-muted wu-table-empty mine');
    expect(empty().getAttribute('title')).toBe('No value');
  });
});
