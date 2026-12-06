import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';

export type CellEmptyProps = Omit<ComponentProps<'span'>, 'children'>;

/**
 * @component CellEmpty
 * Shows a muted dash in a table cell that has no value.
 *
 * The other cell components render it for a null, undefined or empty string value. Use it in your
 * own cells for the same look. It carries the kit `wu-table-empty` part, so a `stacked` DataTable hides
 * the line in its cards while the table layout keeps the dash. A server component: it has no state and no effects.
 *
 * @attribute ...rest - Lands on the `span`; `className` is appended to the core `text-muted` utility and the kit `wu-table-empty` part
 * @example tsx
 *   <CellEmpty />
 * @since 1.0.0
 */
export function CellEmpty({ className, ...rest }: CellEmptyProps) {
  return (
    <span data-test-wu-cell-empty="" {...rest} className={classNames('text-muted wu-table-empty', className)}>
      -
    </span>
  );
}
