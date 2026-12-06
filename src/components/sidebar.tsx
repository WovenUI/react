'use client';

import { forwardRef, useRef, useSyncExternalStore, type ComponentProps, type ForwardedRef, type ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { useDialog } from './-use-dialog';

// Must match the kit md breakpoint, where the topbar menu button appears.
const NARROW_QUERY = '(max-width: 767.98px)';

function subscribe(onChange: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const media = window.matchMedia(NARROW_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function isNarrow(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia) && window.matchMedia(NARROW_QUERY).matches;
}

// The server and the hydrating client render the inline nav.
const isNarrowOnServer = () => false;

export interface SidebarProps extends Omit<ComponentProps<'nav'>, 'children'> {
  collapsed?: boolean;
  pinned?: boolean;
  animated?: boolean;
  dismissible?: boolean;
  open?: boolean;
  label?: string;
  brandTitle?: string;
  brandSubtitle?: string;
  onDismiss?: () => void;
  brand?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

/**
 * @component Sidebar
 * The main navigation column, with a brand header, navigation content and a footer.
 *
 * Renders a `nav`. With `dismissible`, below the kit `md` breakpoint it renders inside a
 * `wu-drawer` dialog from the inline start, with focus trap, Escape and backdrop close; `open`
 * opens it. Navigation content uses the kit parts directly (`wu-sidebar-section`,
 * `wu-sidebar-heading`, `wu-sidebar-list`, `wu-sidebar-link`) or `SidebarLink`. The server render
 * is the inline nav; the drawer mode starts after hydration.
 *
 * @renders wu-sidebar, wu-sidebar-header, wu-sidebar-footer, wu-drawer, wu-title
 * @arg collapsed {boolean} [false] - Kit `collapsed` modifier: an icon rail
 * @arg pinned {boolean} [false] - Kit `pinned` modifier: sticks beside scrolling content and scrolls on its own
 * @arg animated {boolean} [false] - Kit `animated` modifier: animates the width when motion is allowed
 * @arg dismissible {boolean} [false] - Below `md` renders the sidebar in a `wu-drawer` dialog
 * @arg open {boolean} [false] - With `dismissible`, below `md`: opens the drawer dialog
 * @arg label {string} [Main] - `aria-label` of the nav, and of the drawer dialog
 * @arg brandTitle {string} - Header title when no `brand` is given
 * @arg brandSubtitle {string} - Muted second header line under `brandTitle`
 * @callback onDismiss () - Escape pressed or backdrop clicked while the drawer is open; set `open` to false in response
 * @block brand - Content of `wu-sidebar-header`; replaces the brand title and subtitle
 * @block default - Navigation content, as children
 * @block footer - Content of `wu-sidebar-footer`, pushed to the bottom
 * @attribute ...rest - Lands on the `nav` element in both modes; `className` is appended to the kit classes
 * @example tsx
 *   <Sidebar pinned brandTitle="WovenUI" brandSubtitle="React kit">
 *     <ul className="wu-sidebar-list">
 *       <li><a href="/button" className="wu-sidebar-link"><span className="wu-sidebar-label">Button</span></a></li>
 *     </ul>
 *   </Sidebar>
 * @example tsx
 *   <Sidebar open={open} dismissible onDismiss={close} brandTitle="WovenUI" footer="12 pages">
 *     ...
 *   </Sidebar>
 * @since 1.0.0
 */
export const Sidebar = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLElement, SidebarProps>(function Sidebar({ dismissible, open, label, onDismiss, ...props }, callerRef) {
  const narrow = useSyncExternalStore(subscribe, isNarrow, isNarrowOnServer);
  const ariaLabel = label || 'Main';

  // Its own component, so the dialog opens when it mounts with `open` already true.
  if (dismissible && narrow) {
    return <SidebarDrawer open={Boolean(open)} ariaLabel={ariaLabel} onDismiss={onDismiss} navProps={props} navRef={callerRef} />;
  }
  return <SidebarNav ariaLabel={ariaLabel} navRef={callerRef} {...props} />;
}), { displayName: 'Sidebar' });

type NavProps = Omit<SidebarProps, 'dismissible' | 'open' | 'label' | 'onDismiss' | 'ref'>;

function SidebarDrawer({
  open,
  ariaLabel,
  onDismiss,
  navProps,
  navRef,
}: {
  open: boolean;
  ariaLabel: string;
  onDismiss?: () => void;
  navProps: NavProps;
  navRef: ForwardedRef<HTMLElement>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useDialog(ref, open, { onClose: () => onDismiss?.() });

  // The dismissible sidebar is a wu-drawer dialog below md: focus trap, Escape and backdrop close.
  return (
    <dialog ref={ref} className="wu-drawer inline-start sm animated" aria-label={ariaLabel} data-test-wu-sidebar-drawer="">
      <SidebarNav ariaLabel={ariaLabel} navRef={navRef} {...navProps} />
      <div className="wu-layer" />
    </dialog>
  );
}

function SidebarNav({
  ariaLabel,
  collapsed,
  pinned,
  animated,
  brandTitle,
  brandSubtitle,
  brand,
  footer,
  children,
  className,
  navRef,
  ...rest
}: NavProps & { ariaLabel: string; navRef: ForwardedRef<HTMLElement> }) {
  return (
    <nav
      aria-label={ariaLabel}
      data-test-wu-sidebar=""
      {...rest}
      ref={navRef}
      className={classNames('wu-sidebar', collapsed && 'collapsed', pinned && 'pinned', animated && 'animated', className)}
    >
      {hasNode(brand) ? (
        <div className="wu-sidebar-header">{brand}</div>
      ) : brandTitle ? (
        <div className="wu-sidebar-header">
          <span className="flex col">
            <span className="wu-title sm">{brandTitle}</span>
            {brandSubtitle && <span className="text-sm text-muted">{brandSubtitle}</span>}
          </span>
        </div>
      ) : null}

      {children}

      {hasNode(footer) && <div className="wu-sidebar-footer">{footer}</div>}
    </nav>
  );
}
