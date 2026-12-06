import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';
import type { CellBaseProps } from './-cell';
import { Avatar } from './avatar';
import { CellEmpty } from './cell-empty';

export interface CellPersonProps extends CellBaseProps, Omit<ComponentProps<'span'>, 'children'> {
  name?: string | null;
  initials?: string;
}

/**
 * @component CellPerson
 * Shows a person in a table cell: an extra small avatar with initials, then the name on one line.
 *
 * The name is `name`, else the cell value, trimmed. Without `initials` the first letters of the
 * first two words are used. An empty name renders `CellEmpty`. A server component: it has no state
 * and no effects.
 *
 * @renders wu-avatar
 * @arg name {string} - Person name; wins over `value`
 * @arg value {string} - The cell value, used as the name when `name` is not passed
 * @arg initials {string} - Avatar text; defaults to the first letters of the first two words of the name
 * @arg row {object} - The row, passed by DataTable; unused
 * @arg column {object} - The column, passed by DataTable; unused
 * @attribute ...rest - Lands on the outer `span`; `className` is appended to its core utilities
 * @example tsx
 *   const columns = [{ name: 'Owner', valuePath: 'ownerName', cell: CellPerson }];
 * @example tsx
 *   <CellPerson name="Ada Lovelace" />
 * @since 1.0.0
 */
export function CellPerson({ name: nameArg, value, initials, row: _row, column: _column, className, ...rest }: CellPersonProps) {
  const raw = nameArg ?? value;
  const name = raw === null || raw === undefined ? '' : String(raw).trim();
  if (!name) return <CellEmpty />;
  const letters =
    initials ||
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');

  return (
    <span data-test-wu-cell-person="" {...rest} className={classNames('flex x-center gap-2 whitespace-nowrap text-regular', className)}>
      <Avatar size="xs" initials={letters} />
      <span className="overflow-label" title={name} data-test-wu-cell-person-name="">
        {name}
      </span>
    </span>
  );
}
