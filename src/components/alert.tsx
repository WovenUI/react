'use client';

import { forwardRef, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { VARIANTS } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface AlertProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  variant?: 'brand' | 'success' | 'warning' | 'danger' | 'info' | (string & {});
  title?: string;
  description?: string;
  closable?: boolean;
  onClose?: (event: MouseEvent<HTMLButtonElement>) => void;
  actions?: ReactNode;
  children?: ReactNode;
}

/**
 * @component Alert
 * Shows a message box with an optional title, description, action row and dismiss button.
 *
 * Carries `role="alert"`; pass `role="status"` for a message that should not interrupt. The kit
 * draws the role marker; `closable` adds the dismiss button as the last child, and the caller
 * hides the alert in `onClose`, the component does not. `icon`, `showIcon`, `inline` and `banner`
 * have no kit equivalent and are not props. A client component: it owns the dismiss click.
 *
 * @renders wu-alert, wu-alert-title, wu-alert-actions, wu-alert-close
 * @arg variant {brand | success | warning | danger | info} - Kit role modifier of the same name; secondary and unknown values render the neutral alert
 * @arg title {string} - Bold first line in `wu-alert-title`; ignored when children are given
 * @arg description {string} - Paragraph under the title; ignored when children are given
 * @arg closable {boolean} [false] - Renders the `wu-alert-close` button, labeled "Dismiss alert"
 * @callback onClose (event) - Called when the dismiss button is clicked
 * @block default - Custom content as children; replaces `title` and `description`
 * @block actions - Buttons in the `wu-alert-actions` row under the content
 * @attribute ...rest - Lands on the `wu-alert` element; `className` is appended to the kit classes; a `role` passed here overrides `alert`
 * @example tsx
 *   <Alert variant="success" title="Rent collected" description="$42,000 was collected this week." />
 * @example tsx
 *   <Alert variant="danger" title="Maintenance overdue" closable onClose={dismissAlert} />
 * @example tsx
 *   <Alert variant="warning" title="Check bounced" actions={<Button size="sm" text="Contact tenant" />} />
 * @since 1.0.0
 */
export const Alert = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, AlertProps>(function Alert({ variant, title, description, closable, onClose, actions, children, className, ...rest }, callerRef) {
  const role = variant !== undefined && VARIANTS.includes(variant) ? variant : undefined;

  // The kit draws the marker shape; the close button stays the last child.
  return (
    <div role="alert" data-test-wu-alert="" {...rest} ref={callerRef} className={classNames('wu-alert', role, className)}>
      {hasNode(children) ? (
        children
      ) : (
        <>
          {title && (
            <strong className="wu-alert-title" data-test-wu-alert-title="">
              {title}
            </strong>
          )}
          {description && <p data-test-wu-alert-description="">{description}</p>}
        </>
      )}
      {hasNode(actions) && (
        <div className="wu-alert-actions" data-test-wu-alert-actions="">
          {actions}
        </div>
      )}
      {closable && (
        <button
          type="button"
          className="wu-alert-close"
          aria-label="Dismiss alert"
          data-test-wu-alert-close=""
          onClick={(event) => onClose?.(event)}
        />
      )}
    </div>
  );
}), { displayName: 'Alert' });
