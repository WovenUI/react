import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Breadcrumb } from '../src/components/breadcrumb';

const ROOT = '[data-test-wu-breadcrumb]';
const LINK = '[data-test-wu-breadcrumb-link]';
const CURRENT = '[data-test-wu-breadcrumb-current]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);
const $$ = (selector: string) => document.querySelectorAll<HTMLElement>(selector);

describe('Breadcrumb', () => {
  test('renders a labeled nav around the kit list and marks the last item as the current page', () => {
    render(<Breadcrumb items={[{ label: 'Properties', href: '/properties' }, { label: 'Marina' }]} />);

    expect($(ROOT)!.tagName).toBe('NAV');
    expect($(ROOT)!.className).toBe('wu-breadcrumb');
    expect($(ROOT)!.getAttribute('aria-label')).toBe('Breadcrumb');
    expect($$('ol.wu-breadcrumb-list > li.wu-breadcrumb-item[data-test-wu-breadcrumb-item]')).toHaveLength(2);
    expect($$(LINK)).toHaveLength(1);
    expect($(`a${LINK}`)!.className).toBe('wu-breadcrumb-link');
    expect($(`a${LINK}`)!.getAttribute('href')).toBe('/properties');
    expect($(`a${LINK}`)!.textContent).toBe('Properties');
    expect($(CURRENT)!.textContent).toBe('Marina');
    expect($(CURRENT)!.getAttribute('aria-current')).toBe('page');
  });

  test('parentsOnly links every item and marks none current', () => {
    render(
      <Breadcrumb
        items={[
          { label: 'Components', href: '/woven' },
          { label: 'Page header', href: '/woven/page-header' },
        ]}
        parentsOnly
      />,
    );

    expect($(CURRENT)).toBeNull();
    expect($$(LINK)).toHaveLength(2);
    expect($(`[data-test-wu-breadcrumb-item]:last-child ${LINK}`)!.getAttribute('href')).toBe('/woven/page-header');
  });

  test('an item without href links to #', () => {
    render(<Breadcrumb items={[{ label: 'Home' }, { label: 'Page' }]} />);

    expect($(`a${LINK}`)!.getAttribute('href')).toBe('#');
  });

  test('an item with onClick renders a button that receives the click event', () => {
    const onClick = vi.fn();
    render(<Breadcrumb items={[{ label: 'Back', onClick, href: '/ignored' }, { label: 'Page' }]} />);

    const button = $(`button${LINK}`)!;
    expect(button.getAttribute('type')).toBe('button');
    expect(button.className).toBe('wu-breadcrumb-link');
    expect(button.textContent).toBe('Back');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0]![0].type).toBe('click');
  });

  test('the current item wins over its onClick', () => {
    render(<Breadcrumb items={[{ label: 'Page', onClick: () => {} }]} />);

    expect($(LINK)).toBeNull();
    expect($(CURRENT)!.textContent).toBe('Page');
  });

  test('no items renders an empty list', () => {
    render(<Breadcrumb />);

    expect($('.wu-breadcrumb-list')!.childElementCount).toBe(0);
  });

  test('compact adds the sm modifier', () => {
    render(<Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Page' }]} compact />);

    expect($(ROOT)!.className).toBe('wu-breadcrumb sm');
  });

  test('separator slash adds the slash modifier; other values keep the chevron', () => {
    const items = [{ label: 'Home', href: '/' }, { label: 'Page' }];
    render(
      <>
        <Breadcrumb items={items} separator="slash" className="slash-trail" />
        <Breadcrumb items={items} separator="pipe" className="other-trail" />
      </>,
    );

    expect($('.slash-trail')!.className).toBe('wu-breadcrumb slash slash-trail');
    expect($('.other-trail')!.className).toBe('wu-breadcrumb other-trail');
  });

  test('slash and compact combine in a fixed order', () => {
    render(<Breadcrumb items={[{ label: 'Page' }]} compact separator="slash" />);

    expect($(ROOT)!.className).toBe('wu-breadcrumb slash sm');
  });

  test('rest props land on the nav', () => {
    render(<Breadcrumb items={[{ label: 'Page' }]} data-test-x="" />);

    expect($(ROOT)!.hasAttribute('data-test-x')).toBe(true);
  });

  test('a ref reaches the nav', () => {
    const ref = createRef<HTMLElement>();
    render(<Breadcrumb items={[{ label: 'Page' }]} ref={ref} />);

    expect(ref.current).toBe($(ROOT));
  });
});
