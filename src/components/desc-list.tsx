import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface DescListItem {
  term?: ReactNode;
  description?: ReactNode;
}

export interface DescListProps extends Omit<ComponentProps<'dl'>, 'children'> {
  items?: readonly DescListItem[];
  horizontal?: boolean;
  children?: ReactNode;
}

/**
 * @component DescList
 * Shows term and description pairs in a native description list.
 *
 * Each item renders as a `div` holding one `dt` and one `dd`. The kit layout modifiers without a
 * prop go through `className`: `divided` (lines between pairs), `bordered` (table look) and
 * `columns` (several pairs per row). `compact` has no kit equivalent and is not a prop. A server
 * component: it has no state and no effects.
 *
 * @renders wu-desc-list
 * @arg items {array} [[]] - Objects with `term` and `description`; ignored when children are given
 * @arg horizontal {boolean} [false] - Kit `horizontal` modifier: terms in a column beside their descriptions
 * @block default - Custom `div` elements with `dt` and `dd` children; replaces `items` rendering
 * @attribute ...rest - Lands on the `wu-desc-list` element; `className` is appended to the kit classes
 * @example tsx
 *   <DescList items={leaseDescItems} />
 * @example tsx
 *   <DescList items={leaseDescItems} horizontal className="bordered" />
 * @example tsx
 *   <DescList horizontal className="divided">
 *     <div>
 *       <dt>Status</dt>
 *       <dd><Tag variant="success" text="Active" /></dd>
 *     </div>
 *   </DescList>
 * @since 1.0.0
 */
export function DescList({ items, horizontal, children, className, ...rest }: DescListProps) {
  return (
    <dl data-test-wu-desc-list="" {...rest} className={classNames('wu-desc-list', horizontal && 'horizontal', className)}>
      {hasNode(children)
        ? children
        : (Array.isArray(items) ? items : []).map((entry: DescListItem, index) => (
            <div key={index} data-test-wu-desc-list-group="">
              <dt data-test-wu-desc-list-term="">{entry.term}</dt>
              <dd data-test-wu-desc-list-description="">{entry.description}</dd>
            </div>
          ))}
    </dl>
  );
}
