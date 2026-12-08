import type { ComponentProps, ReactNode } from 'react';
import { lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

// md is the kit default size; xs and xl fall back to core font-size utilities.
const SIZES: Readonly<Record<string, string>> = Object.freeze({ xs: 'text-xs', sm: 'sm', lg: 'lg', xl: 'text-xl' });
const VARIANTS: Readonly<Record<string, string>> = Object.freeze({
  brand: 'text-brand',
  secondary: 'text-gray',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
});
const WEIGHTS: readonly string[] = Object.freeze(['normal', 'medium', 'semibold', 'bold']);
const CLAMPS: readonly string[] = Object.freeze(['2', '3']);

export interface TextProps extends Omit<ComponentProps<'p'>, 'children'> {
  tag?: 'p' | 'span' | (string & {});
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  variant?: 'brand' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | (string & {});
  weight?: 'normal' | 'medium' | 'semibold' | 'bold' | (string & {});
  muted?: boolean;
  subtle?: boolean;
  truncate?: boolean;
  clamp?: 2 | 3 | '2' | '3' | (string & {}) | (number & {});
  text?: ReactNode;
  children?: ReactNode;
}

/**
 * @component Text
 * Renders body text with a size, tone, weight and line limit.
 *
 * Renders the kit `wu-text` as a `p`, or a `span` with `tag="span"`. Sizes sm and lg and the muted
 * tone are kit modifiers, md is the kit default; xs, xl, the role tones, subtle, weights and
 * truncation are core utilities (`text-xs`, `text-brand`, `text-subtle`, `font-bold`,
 * `truncate-2`). A server component: it has no state and no effects.
 *
 * @renders wu-text
 * @arg tag {p | span} [p] - Element; unknown values render `p`
 * @arg size {xs | sm | md | lg | xl} [md] - Kit `sm` or `lg`; xs and xl add core `text-xs` and `text-xl`; md and unknown values render the kit default
 * @arg variant {brand | secondary | success | warning | danger | info} - Core role text color utility; secondary adds `text-gray`; unknown values add nothing
 * @arg weight {normal | medium | semibold | bold} - Core `font-{weight}` utility
 * @arg muted {boolean} [false] - Kit `muted` modifier
 * @arg subtle {boolean} [false] - Core `text-subtle` utility, lighter than muted and below 4.5:1, so for non-essential text only (icons, separators, meta)
 * @arg truncate {boolean} [false] - Core `truncate` utility: one line with an ellipsis
 * @arg clamp {2 | 3} - Core `truncate-2` or `truncate-3` utility; a number or a string
 * @arg text {string} - Content when no children are given
 * @block default - Content as children; replaces `text`
 * @attribute ...rest - Lands on the `p` or `span`; `className` is appended to the kit classes
 * @example tsx
 *   <Text muted text="Last synced 4 minutes ago." />
 * @example tsx
 *   <Text tag="span" size="xs" text="Inline span" />
 * @example tsx
 *   <Text clamp={2} text={longText} />
 * @since 1.0.0
 */
export function Text({ tag, size, variant, weight, muted, subtle, truncate, clamp, text, children, className, ...rest }: TextProps) {
  const Tag = tag === 'span' ? 'span' : 'p';
  const classes = classNames(
    'wu-text',
    lookup(SIZES, size),
    muted && 'muted',
    subtle && 'text-subtle',
    lookup(VARIANTS, variant),
    weight !== undefined && WEIGHTS.includes(weight) && `font-${weight}`,
    truncate && 'truncate',
    CLAMPS.includes(String(clamp)) && `truncate-${clamp}`,
    className,
  );

  return (
    <Tag data-test-wu-text="" {...rest} className={classes}>
      {hasNode(children) ? children : text}
    </Tag>
  );
}
