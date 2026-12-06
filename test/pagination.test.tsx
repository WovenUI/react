import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Pagination } from '../src/components/pagination';

const STATUS = '[data-test-wu-pagination-status]';
const PREV = '[data-test-wu-pagination-prev]';
const NEXT = '[data-test-wu-pagination-next]';
const SELECT = '[data-test-wu-pagination-select]';
const el = <T extends Element = HTMLButtonElement>(selector: string) => document.querySelector<T>(selector)!;
const page = (n: number) => el(`[data-test-wu-pagination-page="${n}"]`);

const pageList = () =>
  Array.from(document.querySelectorAll('.wu-pagination-list li'))
    .slice(1, -1)
    .map((li) => (li.querySelector('.wu-pagination-ellipsis') ? '...' : li.textContent!.trim()));

describe('Pagination', () => {
  test('it renders the kit nav, status, list and steps', () => {
    render(<Pagination total={25} perPage={10} />);

    const nav = el<HTMLElement>('[data-test-wu-pagination]');
    expect(nav.tagName).toBe('NAV');
    expect(nav.getAttribute('aria-label')).toBe('Pagination');
    expect(nav.getAttribute('class')).toBe('wu-pagination sm');
    expect(el(STATUS).getAttribute('class')).toBe('wu-pagination-total');
    expect(el(PREV).getAttribute('class')).toBe('wu-btn wu-pagination-prev');
    expect(el(PREV).getAttribute('aria-label')).toBe('Previous page');
    expect(el(NEXT).getAttribute('class')).toBe('wu-btn wu-pagination-next');
    expect(el(NEXT).getAttribute('aria-label')).toBe('Next page');
    expect(page(1).getAttribute('class')).toBe('wu-btn');
    expect(document.querySelector(SELECT), 'no select without a per-page callback').toBeNull();
  });

  test('it disables previous on the first page and next on the last page', () => {
    const props = { limit: '10', total: 25, onPrevious: () => {}, onNext: () => {}, onLimitChange: () => {} };
    const { rerender } = render(<Pagination page="1" {...props} />);

    expect(el(PREV).disabled).toBe(true);
    expect(el(NEXT).disabled).toBe(false);

    rerender(<Pagination page="3" {...props} />);
    expect(el(PREV).disabled).toBe(false);
    expect(el(NEXT).disabled).toBe(true);
    expect(el(STATUS).textContent).toBe('21-25 of 25');
  });

  test('it shows the current limit on the per-page select', () => {
    render(<Pagination page={1} limit="20" total={100} perPageOptions={[10, 20, 50]} onLimitChange={() => {}} />);

    expect(el<HTMLSelectElement>(SELECT).value).toBe('20');
    expect(el(SELECT).getAttribute('class')).toBe('wu-select sm');
    expect(el(SELECT).closest('label')!.getAttribute('class')).toBe('wu-pagination-size');
    expect(el(SELECT).closest('label')!.textContent).toContain('per page');
  });

  test('it reports the chosen per-page value as a number', () => {
    const onLimitChange = vi.fn();
    render(<Pagination page={1} limit={20} total={100} perPageOptions={[10, 20, 50]} onLimitChange={onLimitChange} />);

    fireEvent.change(el(SELECT), { target: { value: '50' } });

    expect(onLimitChange.mock.calls).toEqual([[50]]);
  });

  test('a per-page value of 0 is ignored', () => {
    const onPerPageChange = vi.fn();
    render(<Pagination total={100} perPageOptions={[0, 10]} onPerPageChange={onPerPageChange} />);

    fireEvent.change(el(SELECT), { target: { value: '0' } });

    expect(onPerPageChange).not.toHaveBeenCalled();
  });

  test('both per-page callbacks are called when both are given', () => {
    const onPerPageChange = vi.fn();
    const onLimitChange = vi.fn();
    render(<Pagination total={300} onPerPageChange={onPerPageChange} onLimitChange={onLimitChange} />);

    fireEvent.change(el(SELECT), { target: { value: '250' } });

    expect(onPerPageChange.mock.calls).toEqual([[250]]);
    expect(onLimitChange.mock.calls).toEqual([[250]]);
  });

  test('it falls back to 50 per page when limit is missing', () => {
    render(<Pagination page={1} total={120} onLimitChange={() => {}} />);

    expect(el(STATUS).textContent).toBe('1-50 of 120');
    expect(el<HTMLSelectElement>(SELECT).value).toBe('50');
  });

  test('perPage wins over limit', () => {
    render(<Pagination perPage={10} limit={20} total={100} />);

    expect(el(STATUS).textContent).toBe('1-10 of 100');
  });

  test('it prints the range only with rangeOnly', () => {
    render(<Pagination page={1} perPage={50} total={120} rangeOnly />);

    expect(el(STATUS).textContent).toBe('1-50');
  });

  test('it prints the range and total by default', () => {
    render(<Pagination page={3} perPage={50} total={120} />);

    expect(el(STATUS).textContent).toBe('101-120 of 120');
  });

  test('size sets the nav and per-page select modifier; xs folds into sm', () => {
    render(
      <>
        <Pagination total={100} size="lg" onPerPageChange={() => {}} data-test-size="lg" />
        <Pagination total={100} size="xs" data-test-size="xs" />
        <Pagination total={100} size="sm" data-test-size="sm" />
      </>,
    );

    expect(el('[data-test-size="lg"]').getAttribute('class')).toBe('wu-pagination lg');
    expect(el(`[data-test-size="lg"] ${SELECT}`).getAttribute('class')).toBe('wu-select lg');
    expect(el('[data-test-size="xs"]').getAttribute('class')).toBe('wu-pagination sm');
    expect(el('[data-test-size="sm"]').getAttribute('class')).toBe('wu-pagination sm');
  });

  test('an unknown size renders sm', () => {
    render(<Pagination total={100} size="huge" />);

    expect(el('[data-test-wu-pagination]').getAttribute('class')).toBe('wu-pagination sm');
  });

  test('sm renders sm and size wins over it', () => {
    render(
      <>
        <Pagination total={100} sm data-test-size="sm" />
        <Pagination total={100} sm size="lg" data-test-size="both" />
      </>,
    );

    expect(el('[data-test-size="sm"]').classList.contains('sm')).toBe(true);
    expect(el('[data-test-size="both"]').classList.contains('lg')).toBe(true);
    expect(el('[data-test-size="both"]').classList.contains('sm')).toBe(false);
  });

  test('onPageChange reports the chosen page and skips the current page', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={2} perPage={10} total={50} onPageChange={onPageChange} />);

    fireEvent.click(page(4));
    fireEvent.click(page(2));
    fireEvent.click(el(NEXT));
    fireEvent.click(el(PREV));

    expect(onPageChange.mock.calls).toEqual([[4], [3], [1]]);
    expect(page(2).getAttribute('aria-current')).toBe('page');
    expect(page(1).hasAttribute('aria-current')).toBe(false);
  });

  test('a page click without onPageChange does not throw', () => {
    render(<Pagination page={1} perPage={10} total={50} />);

    fireEvent.click(page(3));
    expect(page(1).getAttribute('aria-current')).toBe('page');
  });

  test('onPerPageChange renders the select with the default options and reports the new number', () => {
    const onPerPageChange = vi.fn();
    render(<Pagination total={300} onPerPageChange={onPerPageChange} />);

    const options = Array.from(document.querySelectorAll(`${SELECT} option`)).map((option) => option.textContent);
    expect(options).toEqual(['50', '100', '250']);
    fireEvent.change(el(SELECT), { target: { value: '100' } });

    expect(onPerPageChange.mock.calls).toEqual([[100]]);
  });

  test('past seven pages the list keeps the first, the last and the current page with its neighbors', () => {
    const { rerender } = render(<Pagination page={10} perPage={10} total={200} />);
    expect(pageList()).toEqual(['1', '...', '9', '10', '11', '...', '20']);
    expect(el('.wu-pagination-ellipsis').textContent).toBe('…');

    rerender(<Pagination page={1} perPage={10} total={200} />);
    expect(pageList()).toEqual(['1', '2', '...', '20']);

    rerender(<Pagination page={20} perPage={10} total={200} />);
    expect(pageList()).toEqual(['1', '...', '19', '20']);
  });

  test('seven pages or fewer are listed in full', () => {
    render(<Pagination page={4} perPage={10} total={70} />);

    expect(pageList()).toEqual(['1', '2', '3', '4', '5', '6', '7']);
  });

  test('a total of 0 reads 0 results with one page', () => {
    render(<Pagination total={0} />);

    expect(el(STATUS).textContent).toBe('0 results');
    expect(pageList()).toEqual(['1']);
    expect(el(PREV).disabled).toBe(true);
    expect(el(NEXT).disabled).toBe(true);
  });

  test('onPrevious and onNext replace the page steps', () => {
    const calls: Array<string | number> = [];
    render(
      <Pagination
        page={2}
        perPage={10}
        total={50}
        onPrevious={() => calls.push('previous')}
        onNext={() => calls.push('next')}
        onPageChange={(n) => calls.push(n)}
      />,
    );

    fireEvent.click(el(PREV));
    fireEvent.click(el(NEXT));

    expect(calls).toEqual(['previous', 'next']);
  });

  test('the disabled steps do nothing on the first and last page', () => {
    const onPageChange = vi.fn();
    const { rerender } = render(<Pagination page={1} perPage={10} total={10} onPageChange={onPageChange} />);
    fireEvent.click(el(PREV));
    fireEvent.click(el(NEXT));

    rerender(<Pagination page={1} perPage={10} total={10} onPageChange={onPageChange} />);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  test('rest props land on the nav and className is appended', () => {
    render(<Pagination total={10} className="extra" data-test-x="1" />);

    expect(el('[data-test-wu-pagination]').getAttribute('class')).toBe('wu-pagination sm extra');
    expect(el('[data-test-wu-pagination]').getAttribute('data-test-x')).toBe('1');
  });

  test('a ref reaches the nav', () => {
    const ref = createRef<HTMLElement>();
    render(<Pagination total={10} ref={ref} />);

    expect(ref.current).toBe(el('[data-test-wu-pagination]'));
  });
});
