import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

// Kit sizes by rendered font size: sm lg, default xl, lg 2xl, xl 3xl; unset renders 2xl.
const SIZES: Readonly<Record<string, string | null>> = Object.freeze({
  xs: 'sm',
  sm: 'sm',
  md: 'sm',
  lg: 'sm',
  xl: null,
  '2xl': 'lg',
  '3xl': 'xl',
});
const WEIGHTS: readonly string[] = Object.freeze(['normal', 'medium', 'semibold', 'bold']);
const TAGS = Object.freeze(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const);

type HeadingTag = (typeof TAGS)[number];

export interface TitleProps extends Omit<ComponentProps<'h2'>, 'children'> {
  tag?: HeadingTag | (string & {});
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | (string & {});
  weight?: 'normal' | 'medium' | 'semibold' | 'bold' | (string & {});
  truncate?: boolean;
  text?: ReactNode;
  children?: ReactNode;
}

/**
 * @component Title
 * Renders a heading whose level and visual size are chosen apart.
 *
 * Renders the kit `wu-title` as an `h1` to `h6`, `h2` by default. Pick the level from the document
 * outline and the size from `size`, named by rendered font size. A server component: it has no
 * state and no effects.
 *
 * @renders wu-title
 * @arg tag {h1 | h2 | h3 | h4 | h5 | h6} [h2] - Heading element; unknown values render `h2`
 * @arg size {xs | sm | md | lg | xl | 2xl | 3xl} - Kit size by rendered font size: xs, sm, md and lg render kit `sm`; xl the kit default; 2xl kit `lg`; 3xl kit `xl`; omitted or unknown renders kit `lg`
 * @arg weight {normal | medium | semibold | bold} - Core `font-{weight}` utility
 * @arg truncate {boolean} [false] - Core `truncate` utility: one line with an ellipsis
 * @arg text {string} - Content when no children are given
 * @block default - Content as children; replaces `text`
 * @attribute ...rest - Lands on the heading element; `className` is appended to the kit classes
 * @example tsx
 *   <Title tag="h1" size="xl" text="An h1 at the xl size" />
 * @example tsx
 *   <Title size="xl" weight="semibold" text="Riverside Tower" />
 * @example tsx
 *   <Title size="sm" tag="h5"><Icon icon="buildings" /> Children content</Title>
 * @since 1.0.0
 */
export function Title({ tag, size, weight, truncate, text, children, className, ...rest }: TitleProps) {
  const Tag: HeadingTag = (TAGS as readonly string[]).includes(tag as string) ? (tag as HeadingTag) : 'h2';
  const kitSize = typeof size === 'string' && Object.hasOwn(SIZES, size) ? SIZES[size] : 'lg';
  const weightClass = weight !== undefined && WEIGHTS.includes(weight) ? `font-${weight}` : undefined;

  return (
    <Tag data-test-wu-title="" {...rest} className={classNames('wu-title', kitSize, weightClass, truncate && 'truncate', className)}>
      {hasNode(children) ? children : text}
    </Tag>
  );
}
