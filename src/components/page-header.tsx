import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface PageHeaderProps extends Omit<ComponentProps<'header'>, 'title' | 'children'> {
  title?: string;
  subtitle?: string;
  bordered?: boolean;
  breadcrumb?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
}

/**
 * @component PageHeader
 * Heads a page with its title, a subtitle, a breadcrumb row, meta facts and actions.
 *
 * The title renders as the page `h1`. A `breadcrumb` node renders as a direct child, so the kit
 * gives it its own row above the title. The main column renders only when there is a title, a
 * subtitle or `meta`. A server component: it has no state and no effects.
 *
 * @renders wu-page-header, wu-page-header-main, wu-page-header-title, wu-page-header-text, wu-page-header-actions
 * @arg title {string} - Page title in `wu-page-header-title`, an `h1`
 * @arg subtitle {string} - Line under the title in `wu-page-header-text`
 * @arg bordered {boolean} [false] - Kit `divided` modifier: a rule and padding under the header
 * @block breadcrumb - Trail on its own row above the title; pass a `Breadcrumb`
 * @block meta - Tags, badges and short facts beside the title, in a muted small text row
 * @block actions - Buttons in `wu-page-header-actions`, aligned to the inline end
 * @attribute ...rest - Lands on the `header` element; `className` is appended to the kit classes
 * @example tsx
 *   <PageHeader title="Riverside Tower" subtitle="42 units, South Congress" bordered />
 * @example tsx
 *   <PageHeader
 *     title="Riverside Tower"
 *     breadcrumb={<Breadcrumb items={crumbs} />}
 *     meta={<Tag variant="success" text="Active" />}
 *   />
 * @example tsx
 *   <PageHeader
 *     title="Riverside Tower"
 *     actions={
 *       <>
 *         <Button size="sm" text="Export" />
 *         <Button variant="brand" size="sm" text="Add Unit" />
 *       </>
 *     }
 *   />
 * @since 1.0.0
 */
export function PageHeader({ title, subtitle, bordered, breadcrumb, meta, actions, className, ...rest }: PageHeaderProps) {
  const hasMeta = hasNode(meta);
  const heading = title && (
    <h1 className="wu-page-header-title" data-test-wu-page-header-title="">
      {title}
    </h1>
  );

  // A breadcrumb renders as a direct child, so the kit gives it its own row above the title.
  return (
    <header data-test-wu-page-header="" {...rest} className={classNames('wu-page-header', bordered && 'divided', className)}>
      {hasNode(breadcrumb) && breadcrumb}
      {(title || subtitle || hasMeta) && (
        <div className="wu-page-header-main">
          {hasMeta ? (
            <div className="flex x-center gap-3 wrap">
              {heading}
              <div className="flex x-center gap-2 wrap text-sm text-muted" data-test-wu-page-header-meta="">
                {meta}
              </div>
            </div>
          ) : (
            heading
          )}
          {subtitle && (
            <p className="wu-page-header-text" data-test-wu-page-header-subtitle="">
              {subtitle}
            </p>
          )}
        </div>
      )}
      {hasNode(actions) && (
        <div className="wu-page-header-actions" data-test-wu-page-header-actions="">
          {actions}
        </div>
      )}
    </header>
  );
}
