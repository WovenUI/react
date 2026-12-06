import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';
import { cellArg, isBlank, type CellBaseProps } from './-cell';
import { CellEmpty } from './cell-empty';

export interface CellLinkProps extends CellBaseProps, Omit<ComponentProps<'a'>, 'children' | 'href'> {
  href?: string;
  fallback?: string;
}

type HrefArg = string | ((row: object | undefined) => string | null | undefined);

/**
 * @component CellLink
 * Shows a value as a brand colored link in a table cell.
 *
 * Renders a plain `a`. The target is `href`, else the column's `cellArgs.href`: a string, or a
 * function called with the row, so one column definition links every row to its own page. The
 * Ember kit's `route`, `model`, `models`, `modelPath` and `modelPaths` are dropped: React has no
 * router in the kit, so routing libraries pass their URL through `href`. A null, undefined or
 * empty value shows `fallback` (or `cellArgs.fallback`) as the link text, and `CellEmpty` without
 * one. A server component: it has no state and no effects.
 *
 * @arg value {any} - Link text and `title`
 * @arg href {string} - Link target; wins over `cellArgs.href`
 * @arg fallback {string} - Link text when the value is empty; wins over `cellArgs.fallback`
 * @arg row {object} - The row, passed to a `cellArgs.href` function
 * @arg column {object} - The column; its `cellArgs` may hold `href` and `fallback`
 * @attribute ...rest - Lands on the `a`; `className` is appended to the core `text-brand whitespace-nowrap` utilities
 * @example tsx
 *   const columns = [{ name: 'Lease', valuePath: 'title', cell: CellLink, cellArgs: { href: (row) => `/leases/${row.id}` } }];
 * @example tsx
 *   <CellLink value="Lease 7" href="/leases/7" fallback="Untitled" />
 * @since 1.0.0
 */
export function CellLink({ value, href, fallback, row, column, className, ...rest }: CellLinkProps) {
  const text = isBlank(value) ? (fallback ?? (cellArg(column, 'fallback') as string | undefined)) : String(value);
  if (isBlank(text)) return <CellEmpty />;
  const target = href ?? (cellArg(column, 'href') as HrefArg | undefined);
  const url = typeof target === 'function' ? target(row) : target;

  return (
    <a href={url ?? undefined} title={text} data-test-wu-cell-link="" {...rest} className={classNames('text-brand whitespace-nowrap', className)}>
      {text}
    </a>
  );
}
