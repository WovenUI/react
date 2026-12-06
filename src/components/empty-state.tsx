import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  icon?: ReactNode;
  title?: string;
  description?: string;
  size?: 'sm' | 'xs' | (string & {});
  bordered?: boolean;
  actions?: ReactNode;
}

/**
 * @component EmptyState
 * Fills an empty list, table or panel with an icon, a title, a short explanation and actions.
 *
 * The icon slot is `aria-hidden`; the title and description render as paragraphs only when given.
 * The kit has sm only (lg renders the default) and no fill modifier; `bordered` maps to dashed. A
 * server component: it has no state and no effects.
 *
 * @renders wu-empty-state
 * @arg icon {string} - Glyph in the `wu-empty-state-icon` slot; a node is the icon block
 * @arg title {string} - `wu-empty-state-title` paragraph
 * @arg description {string} - `wu-empty-state-text` paragraph
 * @arg size {sm | xs} - Kit `sm`, the compact size; xs renders sm, other values render the default
 * @arg bordered {boolean} [false] - Kit `dashed` modifier: dashed border and radius
 * @block icon - A node passed as `icon` is custom icon content in the `aria-hidden` icon slot
 * @block actions - Buttons in the `wu-empty-state-actions` row
 * @attribute ...rest - Lands on the `wu-empty-state` element; `className` is appended to the kit classes
 * @example tsx
 *   <EmptyState icon="🏢" title="No properties yet" description="Add your first property to start tracking units." />
 * @example tsx
 *   <EmptyState icon="🏢" title="No properties yet" actions={<Button variant="brand" size="sm" text="Add Property" />} />
 * @example tsx
 *   <EmptyState title="Nothing to review" description="Documents you upload will appear here." icon={<Icon icon="tray" />} />
 * @example tsx
 *   <EmptyState icon="🔍" size="sm" bordered title="No results" />
 * @since 1.0.0
 */
export function EmptyState({ icon, title, description, size, bordered, actions, className, ...rest }: EmptyStateProps) {
  // An empty string is no icon, as in Ember; any other node fills the slot.
  const showIcon = typeof icon === 'string' ? icon !== '' : hasNode(icon);

  return (
    <div
      data-test-wu-empty-state=""
      {...rest}
      className={classNames('wu-empty-state', (size === 'sm' || size === 'xs') && 'sm', bordered && 'dashed', className)}
    >
      {showIcon && (
        <span className="wu-empty-state-icon" aria-hidden="true" data-test-wu-empty-state-icon="">
          {icon}
        </span>
      )}
      {title && (
        <p className="wu-empty-state-title" data-test-wu-empty-state-title="">
          {title}
        </p>
      )}
      {description && (
        <p className="wu-empty-state-text" data-test-wu-empty-state-description="">
          {description}
        </p>
      )}
      {hasNode(actions) && (
        <div className="wu-empty-state-actions" data-test-wu-empty-state-actions="">
          {actions}
        </div>
      )}
    </div>
  );
}
