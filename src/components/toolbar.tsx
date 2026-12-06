import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';

export interface ToolbarProps extends ComponentProps<'div'> {
  bordered?: boolean;
  size?: 'sm' | (string & {});
}

/**
 * @component Toolbar
 * Lays out a row of controls with groups, separators and an end group.
 *
 * Renders the kit `wu-toolbar`. Its parts are plain markup in the children: `wu-toolbar-group` for
 * controls that stay together, a `span.wu-toolbar-separator` with `aria-hidden` between groups,
 * and `wu-toolbar-end` to push itself and what follows to the end. A server component: it has no
 * state and no effects.
 *
 * @renders wu-toolbar
 * @arg bordered {boolean} [false] - Kit `boxed` modifier: border, padding and the alternate background
 * @arg size {sm} - Kit `sm` modifier, the smaller gap; other values add nothing
 * @block default - The controls and the kit toolbar parts, as children
 * @attribute ...rest - Lands on the `wu-toolbar` element; `className` is appended to the kit classes
 * @example tsx
 *   <Toolbar>
 *     <div className="wu-toolbar-group">
 *       <Button size="sm" text="All Units" />
 *       <Button variant="ghost" size="sm" text="Occupied" />
 *     </div>
 *     <div className="wu-toolbar-end">
 *       <Button variant="brand" size="sm" text="Add Unit" />
 *     </div>
 *   </Toolbar>
 * @example tsx
 *   <Toolbar bordered size="sm">
 *     <Button variant="ghost" size="sm" text="Vacant" />
 *     <span className="wu-toolbar-separator" aria-hidden="true"></span>
 *     <Button variant="ghost" size="sm" text="Export" />
 *   </Toolbar>
 * @since 1.0.0
 */
export function Toolbar({ bordered, size, className, ...rest }: ToolbarProps) {
  return <div data-test-wu-toolbar="" {...rest} className={classNames('wu-toolbar', bordered && 'boxed', size === 'sm' && 'sm', className)} />;
}
