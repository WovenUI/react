import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { Breadcrumb, type BreadcrumbItem } from './breadcrumb';
import { PageHeader } from './page-header';

export interface DetailPageProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  crumbs?: readonly BreadcrumbItem[];
  title?: string;
  titleFallback?: string;
  subtitle?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  body?: ReactNode;
}

/**
 * @component DetailPage
 * Lays out a record page: a page header with parent crumbs, title, meta and actions, then the body.
 *
 * Composes `PageHeader` with a compact, parents only `Breadcrumb`, never a back button; the title
 * is the page's `h1`. The column of header and body uses core utilities (`flex col gap-6`). The
 * Ember crumb keys `route`, `model` and `models` are dropped: the kit has no router. A server
 * component: it has no state and no effects.
 *
 * @renders wu-page-header, wu-breadcrumb
 * @arg crumbs {array} - Breadcrumb items for the parent pages, as `Breadcrumb` `items`; every crumb is a link
 * @arg title {string} - Page title in the header `h1`
 * @arg titleFallback {string} - Title used when `title` is empty, so a record without a name still gets an `h1`
 * @arg subtitle {string} - Line under the title
 * @block meta - Tags and status beside the title
 * @block actions - Record actions at the end of the header
 * @block body - Page content under the header, usually cards
 * @attribute ...rest - Lands on the outer column element; `className` is appended to its classes
 * @example tsx
 *   <DetailPage
 *     crumbs={[{ label: 'Leases', href: '/leases' }]}
 *     title="Unit 101, Sample Tower"
 *     subtitle="Lease L-1001"
 *     meta={<Tag variant="success" text="Active" />}
 *     actions={<Button variant="brand" text="Renew" />}
 *     body={<Card title="Summary">...</Card>}
 *   />
 * @example tsx
 *   <DetailPage crumbs={[{ label: 'Contacts', href: '/contacts' }]} title={contact.name} titleFallback="Unnamed contact" body={details} />
 * @since 1.0.0
 */
export function DetailPage({ crumbs, title, titleFallback, subtitle, meta, actions, body, className, ...rest }: DetailPageProps) {
  // No title and no titleFallback is the crumb-only header.
  return (
    <div data-test-wu-detail-page="" {...rest} className={classNames('flex col gap-6', className)}>
      <PageHeader
        title={title || titleFallback}
        subtitle={subtitle}
        breadcrumb={<Breadcrumb items={crumbs} compact parentsOnly />}
        meta={meta}
        actions={actions}
      />
      {body}
    </div>
  );
}
