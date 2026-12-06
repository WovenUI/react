import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Topbar } from '../src/components/topbar';

const TOPBAR = '[data-test-wu-topbar]';
const TOGGLE = '[data-test-wu-topbar-toggle]';
const END = '.wu-topbar-end';
const el = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

describe('Topbar', () => {
  test('renders a header with the kit topbar class and an end group', () => {
    render(<Topbar />);

    expect(el(TOPBAR).tagName).toBe('HEADER');
    expect(el(TOPBAR).getAttribute('class')).toBe('wu-topbar');
    expect(document.querySelector(`${TOPBAR} > ${END}`)).not.toBeNull();
  });

  test('sticky adds pinned, both ways', () => {
    const { rerender } = render(<Topbar sticky />);
    expect(el(TOPBAR).getAttribute('class')).toBe('wu-topbar pinned');

    rerender(<Topbar sticky={false} />);
    expect(el(TOPBAR).getAttribute('class')).toBe('wu-topbar');
  });

  test('no navigation toggle without onToggle', () => {
    render(<Topbar />);

    expect(document.querySelector(TOGGLE)).toBeNull();
  });

  test('onToggle renders a labeled quiet icon button hidden from md up', () => {
    render(<Topbar onToggle={() => {}} />);

    expect(el(TOGGLE).tagName).toBe('BUTTON');
    expect(el(TOGGLE).getAttribute('type')).toBe('button');
    expect(el(TOGGLE).getAttribute('aria-label')).toBe('Toggle navigation');
    expect(el(TOGGLE).getAttribute('class')).toBe('wu-btn quiet icon hidden@md');
    expect(el(TOGGLE).textContent).toBe('☰');
  });

  test('clicking the toggle calls onToggle with no arguments', () => {
    const onToggle = vi.fn();
    render(<Topbar onToggle={onToggle} />);

    fireEvent.click(el(TOGGLE));
    fireEvent.click(el(TOGGLE));

    expect(onToggle.mock.calls).toEqual([[], []]);
  });

  test('brand text renders the kit brand part as a span', () => {
    render(<Topbar brand="Acme" />);

    expect(el('.wu-topbar-brand').tagName).toBe('SPAN');
    expect(el('.wu-topbar-brand').textContent).toBe('Acme');
  });

  test('no brand part without brand', () => {
    render(<Topbar />);

    expect(document.querySelector('.wu-topbar-brand')).toBeNull();
  });

  test('a brand node renders in a div', () => {
    render(<Topbar brand={<img alt="Acme logo" data-test-logo="" />} />);

    expect(document.querySelectorAll('.wu-topbar-brand')).toHaveLength(1);
    expect(document.querySelector('div.wu-topbar-brand [data-test-logo]')).not.toBeNull();
  });

  test('search renders between the brand and the end group', () => {
    render(<Topbar brand="Acme" search={<input type="search" aria-label="Search" data-test-search="" />} />);

    const children = Array.from(el(TOPBAR).children);
    expect(children.indexOf(el('[data-test-search]'))).toBe(1);
    expect(document.querySelector(`${END} [data-test-search]`)).toBeNull();
  });

  test('actions render inside the end group', () => {
    render(
      <Topbar
        actions={
          <button type="button" data-test-action="">
            Help
          </button>
        }
      />,
    );

    expect(el(`${END} [data-test-action]`).textContent).toBe('Help');
  });

  test('without a user there is no divider in the end group', () => {
    render(<Topbar />);

    expect(document.querySelector(`${END} hr`)).toBeNull();
  });

  test('userName renders a divider and the name', () => {
    render(<Topbar userName="Ada Lovelace" />);

    expect(el(`${END} hr.wu-divider`).getAttribute('aria-orientation')).toBe('vertical');
    expect(el(`${END} span.flex.col .text-sm`).textContent).toBe('Ada Lovelace');
    expect(document.querySelector(`${END} .text-muted`), 'no role line without userRole').toBeNull();
  });

  test('userRole renders a muted line under the name', () => {
    render(<Topbar userName="Ada" userRole="Owner" />);

    expect(el(`${END} .text-sm.text-muted`).textContent).toBe('Owner');
    expect(document.querySelectorAll(`${END} span.flex.col > span`)).toHaveLength(2);
  });

  test('userRole alone renders nothing', () => {
    render(<Topbar userRole="Owner" />);

    expect(el(TOPBAR).textContent).not.toContain('Owner');
    expect(document.querySelector(`${END} hr`)).toBeNull();
  });

  test('user wins over userName and gets the divider', () => {
    render(<Topbar userName="Ignored" user={<span data-test-avatar="">AL</span>} />);

    expect(document.querySelectorAll(`${END} hr.wu-divider`)).toHaveLength(1);
    expect(el(`${END} div.flex.x-center.gap-2 [data-test-avatar]`).textContent).toBe('AL');
    expect(el(TOPBAR).textContent).not.toContain('Ignored');
  });

  test('actions come before the user in the end group', () => {
    render(
      <Topbar
        userName="Ada"
        actions={
          <button type="button" data-test-action="">
            Help
          </button>
        }
      />,
    );

    const action = el(`${END} [data-test-action]`);
    const divider = el(`${END} hr`);
    expect(Boolean(action.compareDocumentPosition(divider) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  test('rest props land on the header and className is appended', () => {
    render(<Topbar className="extra" data-test-x="" />);

    expect(el(TOPBAR).getAttribute('class')).toBe('wu-topbar extra');
    expect(el(TOPBAR).hasAttribute('data-test-x')).toBe(true);
  });

  test('a ref reaches the header', () => {
    const ref = createRef<HTMLElement>();
    render(<Topbar ref={ref} />);

    expect(ref.current).toBe(el(TOPBAR));
  });
});
