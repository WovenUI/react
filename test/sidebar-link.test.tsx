import { fireEvent, render } from '@testing-library/react';
import { createRef, type MouseEvent } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { SidebarLink } from '../src/components/sidebar-link';

const LINK = '[data-test-wu-sidebar-link]';
const link = () => document.querySelector<HTMLButtonElement>(LINK)!;

describe('SidebarLink', () => {
  test('it renders a kit button row', () => {
    render(<SidebarLink label="Units" />);

    expect(link().tagName).toBe('BUTTON');
    expect(link().getAttribute('class')).toBe('wu-sidebar-link');
    expect(link().getAttribute('type')).toBe('button');
  });

  test('label renders in the kit label span', () => {
    render(<SidebarLink label="Units" />);

    expect(link().querySelector('.wu-sidebar-label')!.textContent).toBe('Units');
  });

  test('the default block wins over label', () => {
    render(
      <SidebarLink label="Ignored">
        Units <b data-test-count="">3</b>
      </SidebarLink>,
    );

    const label = link().querySelector('.wu-sidebar-label')!;
    expect(label.querySelector('[data-test-count]')!.textContent).toBe('3');
    expect(label.textContent).not.toContain('Ignored');
  });

  test('icon renders a glyph hidden from assistive technology, before the label', () => {
    render(<SidebarLink icon="▤" label="Units" />);

    const icon = link().querySelector(':scope > span[aria-hidden="true"]')!;
    expect(icon.textContent).toBe('▤');
    expect(link().firstElementChild).toBe(icon);
  });

  test('no icon renders no icon span', () => {
    render(<SidebarLink label="Units" />);

    expect(link().querySelector('[aria-hidden="true"]')).toBeNull();
    expect(link().childElementCount).toBe(1);
  });

  test('active sets aria-current page both ways', () => {
    const { rerender } = render(<SidebarLink label="Units" active />);
    expect(link().getAttribute('aria-current')).toBe('page');

    rerender(<SidebarLink label="Units" active={false} />);
    expect(link().hasAttribute('aria-current')).toBe(false);
  });

  test('onClick receives the click event', () => {
    const onClick = vi.fn<(event: MouseEvent<HTMLButtonElement>) => void>();
    render(<SidebarLink label="Units" onClick={onClick} />);

    fireEvent.click(link());

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0]![0].type).toBe('click');
    expect(onClick.mock.calls[0]![0].target).toBe(link());
  });

  test('a click without onClick does not throw', () => {
    render(<SidebarLink label="Units" />);

    fireEvent.click(link());
    expect(link()).not.toBeNull();
  });

  test('rest props land on the button and className is appended', () => {
    render(<SidebarLink label="Units" className="custom" data-test-x="1" />);

    expect(link().getAttribute('class')).toBe('wu-sidebar-link custom');
    expect(link().getAttribute('data-test-x')).toBe('1');
  });

  test('a ref reaches the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<SidebarLink label="Units" ref={ref} />);

    expect(ref.current).toBe(link());
  });
});
