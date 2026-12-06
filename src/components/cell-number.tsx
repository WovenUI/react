import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';
import { cellArg, isBlank, type CellBaseProps } from './-cell';
import { CellEmpty } from './cell-empty';

export interface CellNumberProps extends CellBaseProps, Omit<ComponentProps<'span'>, 'children'> {
  locale?: string;
}

/**
 * @component CellNumber
 * Shows a whole number in a table cell, grouped for the locale.
 *
 * Formats with `Intl.NumberFormat` and no fraction digits. The locale is `locale`, else the
 * column's `cellArgs.locale`, else the browser language. Zero is a value; an empty value or one
 * that is not a finite number renders `CellEmpty`. Pair it with `numeric: true` on the column for
 * end alignment. A server component: it has no state and no effects.
 *
 * @arg value {number | string} - The number, or a numeric string
 * @arg locale {string} - BCP 47 locale for grouping; wins over `cellArgs.locale`
 * @arg row {object} - The row, passed by DataTable; unused
 * @arg column {object} - The column; its `cellArgs.locale` sets the locale
 * @attribute ...rest - Lands on the `span`; `className` is appended to the core `text-regular` utility
 * @example tsx
 *   const columns = [{ name: 'Units', valuePath: 'units', numeric: true, cell: CellNumber }];
 * @example tsx
 *   <CellNumber value={1234} locale="en-US" />
 * @since 1.0.0
 */
export function CellNumber({ value, locale, row: _row, column, className, ...rest }: CellNumberProps) {
  const number = isBlank(value) ? NaN : Number(value);
  if (!Number.isFinite(number)) return <CellEmpty />;
  const language = locale || (cellArg(column, 'locale') as string | undefined) || (typeof navigator === 'undefined' ? undefined : navigator.language);
  const formatted = new Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(number);

  return (
    <span data-test-wu-cell-number="" {...rest} className={classNames('text-regular', className)}>
      {formatted}
    </span>
  );
}
