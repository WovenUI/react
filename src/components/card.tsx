import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface CardProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  title?: string;
  subtitle?: string;
  header?: ReactNode;
  body?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

/**
 * @component Card
 * Groups related content in a bordered surface with an optional header, body and footer.
 *
 * A header renders from `header`, else from `title` and `subtitle`. The body renders from `body`,
 * else from the children; with neither there is no body. Put the kit `wu-card-link` class on the
 * one real link to stretch it over the whole card. For label and value rows inside a card, use
 * `InfoRow`. `compact`, `flat`, `raised`, `interactive`, `accent` and `selected` have no kit
 * equivalent and are not props. A server component: it has no state and no effects.
 *
 * @renders wu-card, wu-card-header, wu-card-title, wu-card-body, wu-card-footer
 * @arg title {string} - Kit `wu-card-title` heading (`h3`) in a `wu-card-header`; a header renders when a title or subtitle is given
 * @arg subtitle {string} - Muted line under the title, core `text-sm text-muted`
 * @block header - Content of `wu-card-header`; replaces the title and subtitle header
 * @block body - Content of `wu-card-body`; wins over the children
 * @block default - Body content as children when no `body` is given
 * @block footer - Content of `wu-card-footer`, usually actions
 * @attribute ...rest - Lands on the `wu-card` element; `className` is appended to the kit classes
 * @example tsx
 *   <Card title="Riverside Tower" subtitle="Unit 204">
 *     <p className="wu-text sm muted">Sea-facing unit, fully furnished.</p>
 *   </Card>
 * @example tsx
 *   <Card
 *     title="Occupancy"
 *     subtitle="This month"
 *     body={<p className="wu-text sm muted">Named body content.</p>}
 *     footer={<Button size="sm" text="View report" />}
 *   />
 * @example tsx
 *   <Card>
 *     <h3 className="wu-card-title">
 *       <a className="wu-card-link" href="#card-slots">Riverside Tower</a>
 *     </h3>
 *   </Card>
 * @since 1.0.0
 */
export function Card({ title, subtitle, header, body, footer, children, className, ...rest }: CardProps) {
  const bodyContent = hasNode(body) ? body : children;

  // Named blocks take priority; plain children render into the body slot.
  return (
    <div data-test-wu-card="" {...rest} className={classNames('wu-card', className)}>
      {hasNode(header) ? (
        <div className="wu-card-header" data-test-wu-card-header="">
          {header}
        </div>
      ) : title || subtitle ? (
        <div className="wu-card-header" data-test-wu-card-header="">
          <div>
            {title && (
              <h3 className="wu-card-title" data-test-wu-card-title="">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm text-muted" data-test-wu-card-subtitle="">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      ) : null}
      {hasNode(bodyContent) && (
        <div className="wu-card-body" data-test-wu-card-body="">
          {bodyContent}
        </div>
      )}
      {hasNode(footer) && (
        <div className="wu-card-footer" data-test-wu-card-footer="">
          {footer}
        </div>
      )}
    </div>
  );
}
