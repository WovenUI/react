import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';
import { isBlank, type CellBaseProps } from './-cell';
import { CellEmpty } from './cell-empty';

export interface CellTextProps extends CellBaseProps, Omit<ComponentProps<'span'>, 'children'> {}

/**
 * @component CellText
 * Shows a value as regular text in a table cell, with the full text as its title.
 *
 * Set it as a column's `cell` in `DataTable`, or render it yourself. A null, undefined or empty
 * string value renders `CellEmpty`; zero and false are values. A server component: it has no
 * state and no effects.
 *
 * @arg value {any} - The cell value, printed as text and repeated in `title`
 * @arg row {object} - The row, passed by DataTable; unused
 * @arg column {object} - The column, passed by DataTable; unused
 * @attribute ...rest - Lands on the `span`; `className` is appended to the core `text-regular` utility
 * @example tsx
 *   const columns = [{ name: 'Email', valuePath: 'email', cell: CellText }];
 * @example tsx
 *   <CellText value="ada@example.com" />
 * @since 1.0.0
 */
export function CellText({ value, row: _row, column: _column, className, ...rest }: CellTextProps) {
  if (isBlank(value)) return <CellEmpty />;
  const text = String(value);
  return (
    <span title={text} data-test-wu-cell-text="" {...rest} className={classNames('text-regular', className)}>
      {text}
    </span>
  );
}
