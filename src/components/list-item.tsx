import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface ListItemProps extends Omit<ComponentProps<'div'>, 'children'> {
  main?: ReactNode;
  actions?: ReactNode;
}

/**
 * @component ListItem
 * One row with main content and trailing actions, for lists built from your own items.
 *
 * Renders a `div` with the kit `wu-list-item` class and core `flex`, so the core child classes
 * apply and the actions trail at the end. The `main` slot is a growing flex row (core `flex
 * x-center gap-3 grow`) rather than the kit's column body, so leading content and text sit side by
 * side. Each slot renders only when its block is given. A server component: it has no state and
 * no effects.
 *
 * @renders wu-list-item
 * @block main - Primary content in a growing flex row
 * @block actions - Trailing controls in a flex row
 * @attribute ...rest - Lands on the `wu-list-item` element; `className` is appended to the kit classes
 * @example tsx
 *   {units.map((unit) => (
 *     <ListItem
 *       key={unit.id}
 *       main={
 *         <div>
 *           <p className="wu-text sm">{unit.name}</p>
 *           <p className="wu-text sm muted">{unit.tenant}</p>
 *         </div>
 *       }
 *       actions={<Button size="sm" text="Select" onClick={() => select(unit.id)} />}
 *     />
 *   ))}
 * @example tsx
 *   <ListItem main={<><Avatar initials="SU" /> Sample User</>} />
 * @since 1.0.0
 */
export function ListItem({ main, actions, className, ...rest }: ListItemProps) {
  // The main slot holds leading content and text side by side, so it is a growing row, not the kit's column body.
  return (
    <div data-test-wu-list-item="" {...rest} className={classNames('wu-list-item flex', className)}>
      {hasNode(main) && (
        <div className="flex x-center gap-3 grow min-w-0p" data-test-wu-list-item-main="">
          {main}
        </div>
      )}
      {hasNode(actions) && (
        <div className="flex x-center gap-2" data-test-wu-list-item-actions="">
          {actions}
        </div>
      )}
    </div>
  );
}
