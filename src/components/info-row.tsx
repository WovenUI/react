import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface InfoRowProps extends Omit<ComponentProps<'div'>, 'children'> {
  label?: ReactNode;
  value?: ReactNode;
  children?: ReactNode;
}

/**
 * @component InfoRow
 * Shows one label and value pair on a line, for summaries inside a card or panel.
 *
 * The label leads and the value trails. Add the kit `total` modifier through `className` for a
 * summary line: a strong line above, regular label text and a larger value. A server component:
 * it has no state and no effects.
 *
 * @renders wu-info-row, wu-info-row-label, wu-info-row-value
 * @arg label {string} - Leading label, kit `wu-info-row-label`
 * @arg value {string} - Trailing value, kit `wu-info-row-value`, when no children are given
 * @block default - Value content as children, for badges or links instead of plain text; replaces `value`
 * @attribute ...rest - Lands on the `wu-info-row` element; `className` is appended to the kit classes
 * @example tsx
 *   <Card title="Lease Summary">
 *     <InfoRow label="Tenant" value="Carlos Rivera" />
 *     <InfoRow label="Rent" value="$8,500/mo" />
 *   </Card>
 * @example tsx
 *   <InfoRow label="Lease ends">
 *     <Badge variant="warning" text="42 days left" />
 *   </InfoRow>
 * @example tsx
 *   <InfoRow label="Total" value="$129,600" className="total" />
 * @since 1.0.0
 */
export function InfoRow({ label, value, children, className, ...rest }: InfoRowProps) {
  return (
    <div data-test-wu-info-row="" {...rest} className={classNames('wu-info-row', className)}>
      <span className="wu-info-row-label" data-test-wu-info-row-label="">
        {label}
      </span>
      <span className="wu-info-row-value" data-test-wu-info-row-value="">
        {hasNode(children) ? children : value}
      </span>
    </div>
  );
}
