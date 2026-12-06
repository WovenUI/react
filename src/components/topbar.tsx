'use client';

import { forwardRef, type ComponentProps, type ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface TopbarProps extends Omit<ComponentProps<'header'>, 'children'> {
  sticky?: boolean;
  brand?: ReactNode;
  userName?: string;
  userRole?: string;
  onToggle?: () => void;
  search?: ReactNode;
  actions?: ReactNode;
  user?: ReactNode;
}

/**
 * @component Topbar
 * The application header: navigation toggle, brand, search, actions and the signed-in user.
 *
 * Renders the kit `wu-topbar` as a `header`. Passing `onToggle` adds a kit `wu-btn` icon button,
 * labeled "Toggle navigation" and hidden from `md` up, where the sidebar is no longer off-canvas.
 * The end group `wu-topbar-end` always renders; `user` or `userName` adds a vertical kit
 * `wu-divider` before the user part.
 *
 * @renders wu-topbar, wu-topbar-brand, wu-topbar-end, wu-btn, wu-divider
 * @arg sticky {boolean} [false] - Kit `pinned` modifier: sticks to the top of the scroll container
 * @arg brand {string} - Brand text in a `span.wu-topbar-brand`; a node is the brand block
 * @arg userName {string} - Renders the user part at the end when no `user` is given
 * @arg userRole {string} - Second, muted line of the user part; needs `userName`
 * @callback onToggle () - Passing it renders the navigation toggle, shown below `md`, which calls it
 * @block brand - A node passed as `brand` renders in a `div.wu-topbar-brand`, after the toggle
 * @block search - Rendered unwrapped between the brand and the end group
 * @block actions - Controls at the start of `wu-topbar-end`
 * @block user - Replaces the user name and role, after a divider in the end group
 * @attribute ...rest - Lands on the `wu-topbar` header; `className` is appended to the kit classes
 * @example tsx
 *   <Topbar
 *     onToggle={toggleSidebar}
 *     userName="Jane Doe"
 *     userRole="Admin"
 *     brand={<span className="wu-title sm">UI Kit</span>}
 *     actions={<Button size="xs" text="Action" />}
 *   />
 * @example tsx
 *   <Topbar brand="Acme" search={<Input size="sm" placeholder="Search" aria-label="Search" />} />
 * @example tsx
 *   <Topbar sticky onToggle={toggleSidebar} userName="Jane Doe" userRole="Admin" />
 * @since 1.0.0
 */
export const Topbar = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLElement, TopbarProps>(function Topbar({ sticky, brand, userName, userRole, onToggle, search, actions, user, className, ...rest }, callerRef) {
  const brandBlock = hasNode(brand) && typeof brand !== 'string';

  // The toggle shows below md only, where the sidebar is off-canvas.
  return (
    <header data-test-wu-topbar="" {...rest} ref={callerRef} className={classNames(sticky ? 'wu-topbar pinned' : 'wu-topbar', className)}>
      {onToggle && (
        <button
          type="button"
          className="wu-btn quiet icon hidden@md"
          aria-label="Toggle navigation"
          data-test-wu-topbar-toggle=""
          onClick={() => onToggle()}
        >
          ☰
        </button>
      )}

      {brandBlock ? <div className="wu-topbar-brand">{brand}</div> : brand ? <span className="wu-topbar-brand">{brand}</span> : null}

      {search}

      <div className="wu-topbar-end">
        {actions}

        {hasNode(user) ? (
          <>
            <hr className="wu-divider" aria-orientation="vertical" />
            <div className="flex x-center gap-2">{user}</div>
          </>
        ) : userName ? (
          <>
            <hr className="wu-divider" aria-orientation="vertical" />
            <span className="flex col">
              <span className="text-sm">{userName}</span>
              {userRole && <span className="text-sm text-muted">{userRole}</span>}
            </span>
          </>
        ) : null}
      </div>
    </header>
  );
}), { displayName: 'Topbar' });
