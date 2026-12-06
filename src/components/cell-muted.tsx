import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';
import { isBlank, type CellBaseProps } from './-cell';
import { CellEmpty } from './cell-empty';

export interface CellMutedProps extends CellBaseProps, Omit<ComponentProps<'span'>, 'children'> {}

/**
 * @component CellMuted
 * Shows a secondary value as muted text in a table cell, with the full text as its title.
 *
 * Set it as a column's `cell` in `DataTable`, or render it yourself. A null, undefined or empty
 * string value renders `CellEmpty`. A server component: it has no state and no effects.
 *
 * @arg value {any} - The cell value, printed as text and repeated in `title`
 * @arg row {object} - The row, passed by DataTable; unused
 * @arg column {object} - The column, passed by DataTable; unused
 * @attribute ...rest - Lands on the `span`; `className` is appended to the core `text-muted` utility
 * @example tsx
 *   const columns = [{ name: 'Note', valuePath: 'note', cell: CellMuted }];
 * @since 1.0.0
 */
export function CellMuted({ value, row: _row, column: _column, className, ...rest }: CellMutedProps) {
  if (isBlank(value)) return <CellEmpty />;
  const text = String(value);
  return (
    <span title={text} data-test-wu-cell-muted="" {...rest} className={classNames('text-muted', className)}>
      {text}
    </span>
  );
}
