import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface PanelProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  title?: string;
  header?: ReactNode;
  body?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

/**
 * @component Panel
 * Groups related content on a padded surface with an optional header and footer.
 *
 * The header renders only for `title` or `header`, the body only for `body` or children, and the
 * footer only for `footer`. Named blocks win over `title` and the children. `compact`, `raised`
 * and `interactive` have no kit equivalent and are not props. A server component: it has no state
 * and no effects.
 *
 * @renders wu-panel, wu-panel-header, wu-panel-title, wu-panel-body, wu-panel-footer
 * @arg title {string} - Title in `wu-panel-title`, an `h3`, inside `wu-panel-header`
 * @block header - Content of `wu-panel-header`; replaces the title header
 * @block body - Content of `wu-panel-body`; wins over the children
 * @block default - Body content as children when no `body` is given
 * @block footer - Content of `wu-panel-footer`
 * @attribute ...rest - Lands on the `wu-panel` element; `className` is appended to the kit classes
 * @example tsx
 *   <Panel title="Property Filters">
 *     <p className="wu-text sm muted">Default padded panel with a title.</p>
 *   </Panel>
 * @example tsx
 *   <Panel
 *     title="Unit Maintenance"
 *     body="Next inspection in three days."
 *     footer={<Button variant="brand" size="sm" text="Save" />}
 *   />
 * @since 1.0.0
 */
export function Panel({ title, header, body, footer, children, className, ...rest }: PanelProps) {
  const bodyContent = hasNode(body) ? body : children;

  // Named blocks take priority; plain children render into the body slot.
  return (
    <div data-test-wu-panel="" {...rest} className={classNames('wu-panel', className)}>
      {hasNode(header) ? (
        <div className="wu-panel-header" data-test-wu-panel-header="">
          {header}
        </div>
      ) : title ? (
        <div className="wu-panel-header" data-test-wu-panel-header="">
          <h3 className="wu-panel-title" data-test-wu-panel-title="">
            {title}
          </h3>
        </div>
      ) : null}
      {hasNode(bodyContent) && (
        <div className="wu-panel-body" data-test-wu-panel-body="">
          {bodyContent}
        </div>
      )}
      {hasNode(footer) && (
        <div className="wu-panel-footer" data-test-wu-panel-footer="">
          {footer}
        </div>
      )}
    </div>
  );
}
