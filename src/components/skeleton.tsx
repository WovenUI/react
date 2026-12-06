import type { ComponentProps, CSSProperties } from 'react';
import { lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';

// title folds into text and rect into the default block; the kit has text and circle only.
const SHAPES: Readonly<Record<string, string>> = Object.freeze({ text: 'text', title: 'text', circle: 'circle' });
const WIDTHS: Readonly<Record<string, string>> = Object.freeze({ 25: '25%', 50: '50%', 75: '75%', full: '100%' });

export interface SkeletonProps extends Omit<ComponentProps<'div'>, 'children'> {
  shape?: 'text' | 'title' | 'circle' | 'rect' | (string & {});
  width?: 25 | 50 | 75 | 'full' | (string & {}) | (number & {});
  lines?: number | string;
}

/**
 * @component Skeleton
 * A loading placeholder in the shape of the content to come.
 *
 * Every skeleton is animated and hidden from assistive technology. With `lines` above 1 it
 * renders that many kit text lines in a group, and the kit shortens the last line. A server
 * component: it has no state and no effects.
 *
 * @renders wu-skeleton
 * @arg shape {text | title | circle | rect} - Kit `text` or `circle`; title renders `text`, rect and no value render the kit default block
 * @arg width {25 | 50 | 75 | full} - Sets `--wu-skeleton--Width` as a percentage; ignored when `lines` is above 1
 * @arg lines {number} - Above 1 renders that many text lines in an `aria-hidden` group
 * @attribute ...rest - Lands on the skeleton, or on the group with `lines` above 1; `className` is appended to the kit classes
 * @state aria-hidden - `true` on the skeleton or the group
 * @example tsx
 *   <Skeleton shape="text" width="50" />
 * @example tsx
 *   <Skeleton lines={3} />
 * @example tsx
 *   <Skeleton shape="circle" />
 * @since 1.0.0
 */
export function Skeleton({ shape, width, lines, className, ...rest }: SkeletonProps) {
  if (Number(lines) > 1) {
    return (
      <div aria-hidden="true" data-test-wu-skeleton-group="" {...rest} className={className}>
        {Array.from({ length: Number(lines) }, (_, index) => (
          <div key={index} className="wu-skeleton text animated" data-test-wu-skeleton="" />
        ))}
      </div>
    );
  }

  const percent = lookup(WIDTHS, String(width));

  return (
    <div
      style={percent ? ({ '--wu-skeleton--Width': percent } as CSSProperties) : undefined}
      aria-hidden="true"
      data-test-wu-skeleton=""
      {...rest}
      className={classNames('wu-skeleton', lookup(SHAPES, shape), 'animated', className)}
    />
  );
}
