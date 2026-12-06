'use client';

import { forwardRef, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface SidebarLinkProps extends Omit<ComponentProps<'button'>, 'type' | 'onClick' | 'children'> {
  icon?: string;
  label?: string;
  active?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  children?: ReactNode;
}

/**
 * @component SidebarLink
 * A sidebar row that runs an action instead of navigating.
 *
 * Renders a `button` with the kit `wu-sidebar-link` look. For links use an `a` (or your router's
 * link) with `className="wu-sidebar-link"` and `aria-current` instead.
 *
 * @renders wu-sidebar-link, wu-sidebar-label
 * @arg icon {string} - Literal glyph before the label, hidden from assistive technology
 * @arg label {string} - Label in `wu-sidebar-label` when no children are given
 * @arg active {boolean} [false] - Sets `aria-current="page"`, the kit current-link look
 * @callback onClick (event) - The row was clicked
 * @block default - Label content in `wu-sidebar-label`, as children; wins over `label`
 * @attribute ...rest - Lands on the `button` element; `className` is appended to the kit classes
 * @state aria-current - `page` while `active` is set
 * @example tsx
 *   <SidebarLink icon="▤" label="Units" active={active === 'units'} onClick={() => pick('units')} />
 * @example tsx
 *   <SidebarLink icon="▤" onClick={pick}>
 *     Units <Badge count variant="danger" value={3} />
 *   </SidebarLink>
 * @since 1.0.0
 */
export const SidebarLink = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLButtonElement, SidebarLinkProps>(function SidebarLink({ icon, label, active, onClick, children, className, ...rest }, callerRef) {
  // A button row for an action; links are anchors with className wu-sidebar-link and aria-current.
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      data-test-wu-sidebar-link=""
      onClick={(event) => onClick?.(event)}
      {...rest}
      ref={callerRef}
      className={classNames('wu-sidebar-link', className)}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      <span className="wu-sidebar-label">{hasNode(children) ? children : label}</span>
    </button>
  );
}), { displayName: 'SidebarLink' });
