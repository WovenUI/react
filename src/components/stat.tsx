import type { ComponentProps, ReactNode } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { StatInner } from './stat-inner';

// Only the change line takes a role in the kit; row and contentBleed have no kit equivalent.
const DELTA_ROLES: readonly string[] = Object.freeze(['success', 'danger']);

type NativeProps = Omit<ComponentProps<'div'>, 'children' | 'content'> &
  Pick<ComponentProps<'a'>, 'target' | 'rel' | 'download' | 'hrefLang' | 'referrerPolicy'>;

export interface StatProps extends NativeProps {
  label?: ReactNode;
  value?: ReactNode;
  delta?: ReactNode;
  variant?: 'success' | 'danger' | (string & {});
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  icon?: ReactNode;
  href?: string;
  content?: ReactNode;
}

/**
 * @component Stat
 * Shows one headline figure with its label and an optional change line.
 *
 * Renders an anchor with `href`, else a `div`. Both share an inner part that renders, in order:
 * the optional icon in an `aria-hidden` span, the kit `wu-stat-label`, the always present
 * `wu-stat-value`, the `wu-stat-delta` change line and the content block in a plain `div`. The kit
 * stat has no icon or content part, so those two carry no kit class. Only the change line takes a
 * role. The Ember `route`, `model`, `models` and `query` arguments are dropped: the kit has no
 * router. A server component: it has no state and no effects.
 *
 * @renders wu-stat, wu-stat-label, wu-stat-value, wu-stat-delta
 * @arg label {string} - Kit `wu-stat-label`, muted, above the value
 * @arg value {string | number} - Kit `wu-stat-value`, the headline figure; always rendered
 * @arg delta {string} - Kit `wu-stat-delta` change line under the value
 * @arg variant {success | danger} - Role modifier on the change line only; other values render the muted change line
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg` value size; xs renders sm and xl renders lg; omitted renders the kit default
 * @arg icon {string} - Glyph text in an `aria-hidden` span with no kit styling; a node is the icon block
 * @arg href {string} - Renders the stat as an anchor
 * @block icon - A node passed as `icon` is custom icon content in the `aria-hidden` span
 * @block content - Trails the value and change line in a plain `div`, for a sparkline or a note
 * @attribute ...rest - Lands on the `wu-stat` root: the anchor or the `div`; `className` is appended to the kit classes
 * @example tsx
 *   <Stat variant="success" label="Occupancy rate" value="94%" delta="+2.1% this month" />
 * @example tsx
 *   <Stat size="lg" label="Large" value="37" />
 * @example tsx
 *   <Stat href="/leases" label="Open leases" value="37" />
 * @since 1.0.0
 */
export function Stat({ label, value, delta, variant, size, icon, href, content, className, ...rest }: StatProps) {
  const classes = classNames('wu-stat', lookup(SIZE_MAP, size), className);
  const inner = (
    <StatInner
      icon={icon}
      label={label}
      value={value}
      delta={delta}
      deltaClass={variant !== undefined && DELTA_ROLES.includes(variant) ? `wu-stat-delta ${variant}` : 'wu-stat-delta'}
      content={content}
    />
  );

  if (href) {
    return (
      <a href={href} data-test-wu-stat="" {...(rest as ComponentProps<'a'>)} className={classes}>
        {inner}
      </a>
    );
  }

  return (
    <div data-test-wu-stat="" {...rest} className={classes}>
      {inner}
    </div>
  );
}
