import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { CellLink } from '../src/components/cell-link';

const EMPTY_VALUES = [null, undefined, ''];
const link = () => document.querySelector<HTMLAnchorElement>('[data-test-wu-cell-link]');

describe('CellLink', () => {
  test('shows the value as a brand link to href', () => {
    render(<CellLink value="Lease 7" href="/leases/7" className="mine" data-test-own="" />);

    expect(link()!.tagName).toBe('A');
    expect(link()!.textContent).toBe('Lease 7');
    expect(link()!.className).toBe('text-brand whitespace-nowrap mine');
    expect(link()!.getAttribute('href')).toBe('/leases/7');
    expect(link()!.getAttribute('title')).toBe('Lease 7');
    expect(link()!.hasAttribute('data-test-own')).toBe(true);
  });

  test('an empty value renders CellEmpty and no link', () => {
    for (const value of EMPTY_VALUES) {
      const { unmount } = render(<CellLink value={value} href="/leases/7" />);
      expect(document.querySelector('[data-test-wu-cell-empty]')!.textContent, `empty: ${value}`).toBe('-');
      expect(document.querySelector('a')).toBeNull();
      unmount();
    }
  });

  test('fallback is the text when the value is empty; the value wins otherwise', () => {
    for (const value of EMPTY_VALUES) {
      const { unmount } = render(<CellLink value={value} fallback="Untitled" href="/leases/7" />);
      expect(link()!.textContent, `fallback: ${value}`).toBe('Untitled');
      expect(link()!.getAttribute('href')).toBe('/leases/7');
      expect(document.querySelector('[data-test-wu-cell-empty]')).toBeNull();
      unmount();
    }

    render(<CellLink value="Lease 7" fallback="Untitled" href="/leases/7" />);
    expect(link()!.textContent, 'value wins').toBe('Lease 7');
  });

  test('href and fallback come from the column cellArgs; a function href gets the row', () => {
    const row = { id: '9' };
    const { rerender } = render(<CellLink value="Lease 9" row={row} column={{ cellArgs: { href: (r: { id: string }) => `/leases/${r.id}` } }} />);
    expect(link()!.getAttribute('href')).toBe('/leases/9');

    rerender(<CellLink value="" row={row} column={{ cellArgs: { href: '/leases', fallback: 'Open' } }} />);
    expect(link()!.getAttribute('href')).toBe('/leases');
    expect(link()!.textContent).toBe('Open');

    rerender(<CellLink value="Lease 9" href="/direct" row={row} column={{ cellArgs: { href: '/leases' } }} />);
    expect(link()!.getAttribute('href'), 'href wins over cellArgs').toBe('/direct');
  });

  test('without any href the link has none', () => {
    const { rerender } = render(<CellLink value="Lease 9" />);
    expect(link()!.hasAttribute('href')).toBe(false);

    rerender(<CellLink value="Lease 9" column={{ cellArgs: { href: () => null } }} />);
    expect(link()!.hasAttribute('href')).toBe(false);
  });
});
