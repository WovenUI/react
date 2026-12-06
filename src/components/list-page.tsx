'use client';

import { forwardRef, useState, type ComponentProps, type ComponentType, type ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { PageHeader } from './page-header';
import { Pagination, type PaginationProps } from './pagination';

export interface ListPageBodyApi {
  optionsTarget: HTMLElement | null;
}

export interface ListPageFooterApi {
  Pager: ComponentType<PaginationProps>;
}

export interface ListPageProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  title?: string;
  subtitle?: string;
  isEmpty?: boolean;
  hideSwitcher?: boolean;
  action?: ReactNode;
  summary?: ReactNode;
  switcher?: ReactNode;
  toolbar?: ReactNode;
  toolbarEnd?: ReactNode;
  body?: ReactNode | ((page: ListPageBodyApi) => ReactNode);
  empty?: ReactNode;
  footer?: ReactNode | ((page: ListPageFooterApi) => ReactNode);
}

// Ember's (component Pagination rangeOnly=true): the caller's props still win.
function Pager(props: PaginationProps) {
  return <Pagination rangeOnly {...props} />;
}

const FOOTER_API: ListPageFooterApi = Object.freeze({ Pager });

/**
 * @component ListPage
 * Lays out a record list page: header, optional summary and switcher, toolbar, body and footer.
 *
 * Renders a `PageHeader` from `title` and `subtitle`, with the `action` block in its actions slot,
 * then each region in a column. The toolbar row is `wu-list-page-toolbar` and its trailing group
 * `wu-list-page-toolbar-end` (React kit classes from `styles/list-page.scss`); the end group ends
 * with an element the body's table renders its Options trigger into, passed to a function `body`
 * as `optionsTarget`. A function `footer` receives a `Pager`, a `Pagination` preset to show only
 * the range. A client component: it holds the options host element in state.
 *
 * @renders wu-page-header
 * @arg title {string} - Page title, passed to `PageHeader`
 * @arg subtitle {string} - Page subtitle, passed to `PageHeader`
 * @arg isEmpty {boolean} [false] - Renders the `empty` block in place of the `body` block
 * @arg hideSwitcher {boolean} [false] - Hides the `switcher` row even when the block is given
 * @block action - Primary page actions in the header
 * @block summary - Content between the header and the switcher, such as stat cards
 * @block switcher - Row for tabs or a view switcher, spread between start and end
 * @block toolbar - Filters and search at the start of the toolbar row
 * @block toolbarEnd - Controls at the end of the toolbar row, before the table Options trigger
 * @block body - The list, usually a table; a function receives `{ optionsTarget }`, the options host element, null until mounted
 * @block empty - Shown in place of the body while `isEmpty` is set
 * @block footer - Below the body; a function receives `{ Pager }`, `Pagination` with `rangeOnly` set
 * @attribute ...rest - Lands on the page root; `className` is appended to its classes
 * @example tsx
 *   <ListPage title="Vendors" body={({ optionsTarget }) => <VendorTable optionsTarget={optionsTarget} />} />
 * @example tsx
 *   <ListPage
 *     title="Leases"
 *     subtitle="Every lease in the active region."
 *     isEmpty={rows.length === 0}
 *     action={<Button variant="brand" icon="plus" text="New Lease" />}
 *     toolbar={<Input type="search" aria-label="Search leases" value={search} onInput={setSearch} />}
 *     body={({ optionsTarget }) => <LeaseTable rows={rows} optionsTarget={optionsTarget} />}
 *     empty={<EmptyState description="No leases match these filters." />}
 *     footer={({ Pager }) => <Pager page={1} limit={50} total={count} />}
 *   />
 * @since 1.0.0
 */
export const ListPage = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, ListPageProps>(function ListPage({
  title,
  subtitle,
  isEmpty,
  hideSwitcher,
  action,
  summary,
  switcher,
  toolbar,
  toolbarEnd,
  body,
  empty,
  footer,
  className,
  ...rest
}, callerRef) {
  // The body's table renders its Options trigger into this element.
  const [optionsHost, setOptionsHost] = useState<HTMLElement | null>(null);

  return (
    <div data-test-wu-list-page="" {...rest} ref={callerRef} className={classNames('flex col gap-4', className)}>
      <PageHeader title={title} subtitle={subtitle} actions={action} />

      {hasNode(summary) && <div data-test-wu-list-page-summary="">{summary}</div>}

      {hasNode(switcher) && !hideSwitcher && (
        <div className="flex between x-center gap-3 wrap" data-test-wu-list-page-switcher="">
          {switcher}
        </div>
      )}

      <div className="wu-list-page-toolbar flex x-center gap-3 wrap" data-test-wu-list-page-toolbar="">
        {toolbar}
        <div className="wu-list-page-toolbar-end flex x-center gap-3 wrap ms-auto" data-test-wu-list-page-toolbar-end="">
          {toolbarEnd}
          <div data-test-wu-list-page-options="" ref={setOptionsHost} />
        </div>
      </div>

      {isEmpty ? empty : typeof body === 'function' ? body({ optionsTarget: optionsHost }) : body}

      {typeof footer === 'function' ? footer(FOOTER_API) : footer}
    </div>
  );
}), { displayName: 'ListPage' });
