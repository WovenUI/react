'use client';

import { forwardRef, useState, type ComponentProps, type ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { Icon } from './icon';

export interface TableSectionApi {
  optionsTarget: HTMLElement | null;
}

export interface TableSectionProps extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  title?: string;
  icon?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  body?: ReactNode | ((section: TableSectionApi) => ReactNode);
}

/**
 * @component TableSection
 * Frames a table with a heading row: title and meta on the start side, actions and the table options on the end side.
 *
 * Renders a `section` laid out with core utilities (`flex col gap-3`). The heading row carries the
 * kit class `wu-table-section-head` and ends with the `wu-table-section-options` host, both styled
 * in `styles/table-section.scss`; the CSS kit has no table section part. A function `body`
 * receives `optionsTarget`, the host element, for a table to render its Options trigger into with
 * `createPortal`. With no title, meta or actions the heading row stays hidden until something
 * renders into the host.
 *
 * @arg title {string} - Heading text in an `h2` on the start side
 * @arg icon {string} - Phosphor icon name drawn before the title through `Icon`; needs `title`
 * @block meta - Content beside the title, before the end group
 * @block actions - Controls on the end side, before the options host
 * @block body - The table; a function receives `{ optionsTarget }`, the options host element, null until mounted
 * @attribute ...rest - Lands on the `section` element; `className` is appended to the layout classes
 * @state is-bare - Class on the heading row with no title, meta or actions; the row shows only once the options host has content
 * @example tsx
 *   <TableSection title="History" icon="clock" actions={<Button size="sm" text="Add" />} body={<table>...</table>} />
 * @example tsx
 *   <TableSection title="Prices" meta={<Badge variant="success" value="Healthy" />} body={<table>...</table>} />
 * @example tsx
 *   <TableSection body={({ optionsTarget }) => <MyTable optionsTarget={optionsTarget} />} />
 * @since 1.0.0
 */
export const TableSection = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLElement, TableSectionProps>(function TableSection({ title, icon, meta, actions, body, className, ...rest }, callerRef) {
  // The body's table renders its Options trigger into this element.
  const [optionsHost, setOptionsHost] = useState<HTMLElement | null>(null);
  const hasMeta = hasNode(meta);
  const bare = !(title || hasMeta || hasNode(actions));

  return (
    <section data-test-wu-table-section="" {...rest} ref={callerRef} className={classNames('flex col gap-3', className)}>
      <div
        className={classNames('flex between x-center gap-3 wrap wu-table-section-head', bare && 'is-bare')}
        data-test-wu-table-section-head=""
      >
        {(title || hasMeta) && (
          <div className="flex x-center gap-2 wrap" data-test-wu-table-section-start="">
            {title && (
              <h2 className="text-md font-bold" data-test-wu-table-section-title="">
                {icon && (
                  <>
                    <Icon icon={icon} aria-hidden="true" />{' '}
                  </>
                )}
                {title}
              </h2>
            )}
            {meta}
          </div>
        )}
        <div className="flex x-center gap-3 wrap ms-auto" data-test-wu-table-section-end="">
          {actions}
          <div className="wu-table-section-options" data-test-wu-table-section-options="" ref={setOptionsHost} />
        </div>
      </div>

      {typeof body === 'function' ? body({ optionsTarget: optionsHost }) : body}
    </section>
  );
}), { displayName: 'TableSection' });
