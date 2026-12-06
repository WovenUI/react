import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';
import { cellArg, isBlank, type CellBaseProps } from './-cell';
import { CellEmpty } from './cell-empty';
import { Tag } from './tag';

export interface CellTagProps extends CellBaseProps, Omit<ComponentProps<'span'>, 'children'> {
  label?: string | null;
  variant?: 'brand' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | (string & {});
}

/**
 * @component CellTag
 * Shows a value as a kit tag in a table cell, cut with an ellipsis when it does not fit.
 *
 * The text is `label`, else the cell value; the variant is `variant`, else the column's
 * `cellArgs.variant`, checked by `Tag` (unknown words render the default tag). An empty text
 * renders `CellEmpty`. A server component: it has no state and no effects.
 *
 * @renders wu-tag
 * @arg label {string} - Tag text; wins over `value`
 * @arg value {string} - The cell value, used as the text when `label` is not passed
 * @arg variant {brand | secondary | success | warning | danger | info} - Tag color; wins over `cellArgs.variant`
 * @arg row {object} - The row, passed by DataTable; unused
 * @arg column {object} - The column; its `cellArgs.variant` sets the color
 * @attribute ...rest - Lands on the `wu-tag` span; `className` is appended to its classes
 * @example tsx
 *   const columns = [{ name: 'Status', valuePath: 'status', cell: CellTag, cellArgs: { variant: 'success' } }];
 * @example tsx
 *   <CellTag label="Active" variant="success" />
 * @since 1.0.0
 */
export function CellTag({ label: labelArg, value, variant, row: _row, column, className, ...rest }: CellTagProps) {
  const label = labelArg || value;
  if (isBlank(label)) return <CellEmpty />;
  const text = String(label);

  return (
    <Tag
      variant={variant || (cellArg(column, 'variant') as string | undefined)}
      data-test-wu-cell-tag=""
      {...rest}
      className={classNames('max-w-full', className)}
    >
      <span className="overflow-label" title={text}>
        {text}
      </span>
    </Tag>
  );
}
