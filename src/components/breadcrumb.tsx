'use client';

import { forwardRef, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { classNames } from '../utils/-class-names';

export interface BreadcrumbItem {
  label?: ReactNode;
  href?: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

export interface BreadcrumbProps extends Omit<ComponentProps<'nav'>, 'children'> {
  items?: readonly BreadcrumbItem[];
  parentsOnly?: boolean;
  compact?: boolean;
  separator?: 'slash' | (string & {});
}

/**
 * @component Breadcrumb
 * Shows the path to the current page as a trail of links.
 *
 * Renders a `nav` labeled "Breadcrumb" around an ordered list. Each item is an object with
 * `label` and one of `onClick` (a button) or `href` (an anchor, `#` when none is given), checked
 * in that order. The last item is the current page and renders as plain text unless
 * `parentsOnly` is set. The Ember item keys `route`, `model` and `models` are dropped: the kit has
 * no router. A client component: it binds the item `onClick` handlers.
 *
 * @renders wu-breadcrumb, wu-breadcrumb-list, wu-breadcrumb-item, wu-breadcrumb-link
 * @arg items {array} [[]] - Objects with `label` and one of `onClick` or `href`
 * @arg parentsOnly {boolean} [false] - Every item is a parent link and none is marked current; use in a page header whose title names the current page
 * @arg compact {boolean} [false] - Kit `sm` modifier: smaller type
 * @arg separator {slash} - Kit `slash` modifier: a slash instead of the chevron; other values keep the chevron
 * @attribute ...rest - Lands on the `wu-breadcrumb` nav element; `className` is appended to the kit classes
 * @state aria-current - `page` on the text of the last item, unless `parentsOnly` is set
 * @example tsx
 *   <Breadcrumb items={[{ label: 'Properties', href: '/properties' }, { label: 'Marina' }]} />
 * @example tsx
 *   <Breadcrumb items={crumbs} compact parentsOnly />
 * @example tsx
 *   <Breadcrumb items={crumbs} separator="slash" />
 * @since 1.0.0
 */
export const Breadcrumb = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb({ items, parentsOnly, compact, separator, className, ...rest }, callerRef) {
  const list = items || [];
  // parentsOnly: every item is a link to an ancestor; the current page is the host's h1.
  const lastIndex = parentsOnly ? -1 : list.length - 1;

  return (
    <nav
      aria-label="Breadcrumb"
      data-test-wu-breadcrumb=""
      {...rest}
      ref={callerRef}
      className={classNames('wu-breadcrumb', separator === 'slash' && 'slash', compact && 'sm', className)}
    >
      <ol className="wu-breadcrumb-list">
        {list.map((crumb, index) => (
          <li key={index} className="wu-breadcrumb-item" data-test-wu-breadcrumb-item="">
            {index === lastIndex ? (
              <span aria-current="page" data-test-wu-breadcrumb-current="">
                {crumb.label}
              </span>
            ) : crumb.onClick ? (
              <button type="button" className="wu-breadcrumb-link" data-test-wu-breadcrumb-link="" onClick={crumb.onClick}>
                {crumb.label}
              </button>
            ) : (
              <a href={crumb.href ? crumb.href : '#'} className="wu-breadcrumb-link" data-test-wu-breadcrumb-link="">
                {crumb.label}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}), { displayName: 'Breadcrumb' });
