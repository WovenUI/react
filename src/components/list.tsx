import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export type ListEntry = string | { label?: ReactNode; icon?: ReactNode };

export interface ListProps extends Omit<ComponentProps<'ul'>, 'children'> {
  items?: readonly ListEntry[];
  ordered?: boolean;
  compact?: boolean;
  children?: ReactNode;
}

/**
 * @component List
 * Renders a list of short rows from strings, labeled items or your own list items.
 *
 * Renders a `ul`, or an `ol` with `ordered`; both carry `role="list"` and no markers. Each item
 * of `items` becomes a `wu-list-item` with a `wu-list-title` and an optional `aria-hidden` icon.
 * Children replace the generated items. For a row with main content and trailing actions use
 * `ListItem`. Kit modifiers without a prop, such as `divided`, go in `className`. `plain`,
 * `inline` and `bordered` have no kit equivalent and are not props. A server component: it has no
 * state and no effects.
 *
 * @renders wu-list, wu-list-item, wu-list-body, wu-list-title
 * @arg items {array} [[]] - Strings, or objects with `label` and an optional `icon`; ignored when children are given
 * @arg ordered {boolean} [false] - Renders an `ol` instead of a `ul`
 * @arg compact {boolean} [false] - Kit `sm` modifier: tighter row padding
 * @block default - Your own `li` elements with the kit `wu-list-item`, `wu-list-body`, `wu-list-title` and `wu-list-text` parts, as children; replaces `items`
 * @attribute ...rest - Lands on the `ul` or `ol`; `className` is appended to the kit classes
 * @example tsx
 *   <List items={units} />
 * @example tsx
 *   <List items={amenities} ordered compact className="divided" />
 * @example tsx
 *   <List className="divided">
 *     <li className="wu-list-item">
 *       <div className="wu-list-body">
 *         <p className="wu-list-title">March rent</p>
 *         <p className="wu-list-text">Unit 1204, $8,500</p>
 *       </div>
 *       <Tag variant="success" text="Paid" />
 *     </li>
 *   </List>
 * @since 1.0.0
 */
export function List({ items, ordered, compact, children, className, ...rest }: ListProps) {
  // Typed as ul: both elements take the same props, and rest is typed for ul.
  const Tag = (ordered ? 'ol' : 'ul') as 'ul';
  const entries = (Array.isArray(items) ? items : []).map((entry: ListEntry) =>
    typeof entry === 'string' ? { label: entry, icon: null } : { label: entry.label, icon: entry.icon || null },
  );

  return (
    <Tag role="list" data-test-wu-list="" {...rest} className={classNames('wu-list', compact && 'sm', className)}>
      {hasNode(children)
        ? children
        : entries.map((entry, index) => (
            <li key={index} className="wu-list-item" data-test-wu-list-item="">
              {entry.icon && <span aria-hidden="true">{entry.icon}</span>}
              <div className="wu-list-body">
                <span className="wu-list-title">{entry.label}</span>
              </div>
            </li>
          ))}
    </Tag>
  );
}
