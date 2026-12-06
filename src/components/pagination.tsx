'use client';

import { forwardRef, type ChangeEvent, type ComponentProps } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';

const DEFAULT_PER_PAGE_OPTIONS: readonly number[] = Object.freeze([50, 100, 250]);
const SIZES: readonly string[] = Object.freeze(['xs', 'sm', 'lg']);

type PageEntry = { type: 'page'; number: number; active: boolean } | { type: 'ellipsis'; key: string };

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'children'> {
  page?: number | string;
  perPage?: number | string;
  limit?: number | string;
  total?: number | string;
  perPageOptions?: readonly number[];
  size?: 'xs' | 'sm' | 'lg' | (string & {});
  sm?: boolean;
  rangeOnly?: boolean;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (perPage: number) => void;
  onLimitChange?: (limit: number) => void;
  onPrevious?: () => void;
  onNext?: () => void;
}

// Compact list: first, last, current, one neighbor each side, ellipsis between.
function pageEntries(total: number, current: number): PageEntry[] {
  const items: PageEntry[] = [];
  const addPage = (n: number) => items.push({ type: 'page', number: n, active: n === current });

  if (total <= 7) {
    for (let n = 1; n <= total; n++) addPage(n);
    return items;
  }

  addPage(1);
  if (current > 3) items.push({ type: 'ellipsis', key: 'start' });
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let n = start; n <= end; n++) addPage(n);
  if (current < total - 2) items.push({ type: 'ellipsis', key: 'end' });
  addPage(total);
  return items;
}

/**
 * @component Pagination
 * Pages through a long list: a range status, previous and next, page numbers and an optional per-page select.
 *
 * Up to seven pages are listed in full; past that the list shows the first page, the current page
 * with one neighbor on each side, and the last page, with ellipses between. The status reads
 * `start-end of total`, or `0 results` when the total is 0. Passing a per-page callback renders the
 * per-page select, controlled by `perPage`.
 *
 * @renders wu-pagination, wu-pagination-total, wu-pagination-list, wu-pagination-prev, wu-pagination-next, wu-pagination-ellipsis, wu-pagination-size, wu-btn, wu-select
 * @arg page {number} [1] - Current page, starting at 1
 * @arg perPage {number} [50] - Rows per page
 * @arg limit {number} [50] - Alias of `perPage`; `perPage` wins when both are given
 * @arg total {number} [0] - Total row count; drives the page list and the status
 * @arg perPageOptions {array} [[50, 100, 250]] - Choices in the per-page select
 * @arg size {xs | sm | lg} [sm] - Kit `sm` or `lg` on the nav and the per-page select; xs and unknown values render `sm`
 * @arg sm {boolean} [false] - Older spelling of `size="sm"`; `size` wins when both are given
 * @arg rangeOnly {boolean} [false] - Drops `of total` from the status, for hosts that print the count elsewhere
 * @callback onPageChange (page) - A page number, previous or next was chosen; never called for the current page
 * @callback onPerPageChange (perPage) - The per-page select changed, with the new number; passing it renders the select
 * @callback onLimitChange (limit) - Alias of `onPerPageChange`; both are called when both are given
 * @callback onPrevious () - Replaces the previous step for controllers without a page model; not called on page 1
 * @callback onNext () - Replaces the next step; not called on the last page
 * @attribute ...rest - Lands on the `nav` element; `className` is appended to the kit classes
 * @state aria-current - `page` on the button of the current page
 * @state disabled - Set on previous on the first page and on next on the last page
 * @example tsx
 *   <Pagination page={page} limit={limit} total={total} onPageChange={setPage} />
 * @example tsx
 *   <Pagination
 *     page={page}
 *     perPage={10}
 *     total={total}
 *     perPageOptions={[10, 20, 30]}
 *     onPageChange={setPage}
 *     onPerPageChange={setPerPage}
 *   />
 * @example tsx
 *   <Pagination page={page} perPage={10} total={90} onPrevious={previous} onNext={next} />
 * @since 1.0.0
 */
export const Pagination = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLElement, PaginationProps>(function Pagination({
  page: pageArg,
  perPage: perPageArg,
  limit,
  total: totalArg,
  perPageOptions = DEFAULT_PER_PAGE_OPTIONS,
  size: sizeArg,
  sm,
  rangeOnly,
  onPageChange,
  onPerPageChange,
  onLimitChange,
  onPrevious,
  onNext,
  className,
  ...rest
}, callerRef) {
  // `sm` is the older spelling of size="sm".
  const size = typeof sizeArg === 'string' && SIZES.includes(sizeArg) ? sizeArg : sm ? 'sm' : undefined;
  const sizeClass = lookup(SIZE_MAP, size) ?? 'sm';
  const page = Number(pageArg) || 1;
  const perPage = Number(perPageArg ?? limit) || 50;
  const total = Number(totalArg) || 0;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const disablePrevious = page <= 1;
  const disableNext = page >= totalPages;
  const showPerPage = Boolean(onPerPageChange || onLimitChange);

  // rangeOnly drops the total for hosts that print the count elsewhere.
  let statusText = '0 results';
  if (total) {
    const start = (page - 1) * perPage + 1;
    const end = Math.min(page * perPage, total);
    statusText = rangeOnly ? `${start}-${end}` : `${start}-${end} of ${total}`;
  }

  const goToPage = (target: number) => {
    if (target === page) return;
    onPageChange?.(target);
  };

  // Own callbacks let a step-only controller work without a page-number model.
  // The buttons are disabled at the ends, so no step leaves the page range.
  const goToPrevious = () => {
    if (onPrevious) {
      onPrevious();
      return;
    }
    goToPage(page - 1);
  };

  const goToNext = () => {
    if (onNext) {
      onNext();
      return;
    }
    goToPage(page + 1);
  };

  const changePerPage = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = Number(event.target.value);
    if (!value) return;
    onPerPageChange?.(value);
    onLimitChange?.(value);
  };

  return (
    <nav aria-label="Pagination" data-test-wu-pagination="" {...rest} ref={callerRef} className={classNames(`wu-pagination ${sizeClass}`, className)}>
      <span className="wu-pagination-total" data-test-wu-pagination-status="">
        {statusText}
      </span>

      <ul className="wu-pagination-list">
        <li>
          <button
            type="button"
            className="wu-btn wu-pagination-prev"
            aria-label="Previous page"
            disabled={disablePrevious}
            data-test-wu-pagination-prev=""
            onClick={goToPrevious}
          />
        </li>

        {pageEntries(totalPages, page).map((entry, index) =>
          entry.type === 'ellipsis' ? (
            <li key={index}>
              <span className="wu-pagination-ellipsis">&hellip;</span>
            </li>
          ) : (
            <li key={index}>
              <button
                type="button"
                className="wu-btn"
                aria-current={entry.active ? 'page' : undefined}
                data-test-wu-pagination-page={entry.number}
                onClick={() => goToPage(entry.number)}
              >
                {entry.number}
              </button>
            </li>
          ),
        )}

        <li>
          <button
            type="button"
            className="wu-btn wu-pagination-next"
            aria-label="Next page"
            disabled={disableNext}
            data-test-wu-pagination-next=""
            onClick={goToNext}
          />
        </li>
      </ul>

      {showPerPage && (
        <label className="wu-pagination-size">
          <select className={`wu-select ${sizeClass}`} value={String(perPage)} data-test-wu-pagination-select="" onChange={changePerPage}>
            {perPageOptions.map((option, index) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>{' '}
          per page
        </label>
      )}
    </nav>
  );
}), { displayName: 'Pagination' });
