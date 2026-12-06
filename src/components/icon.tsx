import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';

const DIRECTIONAL = /(^|-)(left|right)(-|$)/;

export interface IconProps extends ComponentProps<'i'> {
  icon?: string;
  size?: string;
  color?: string;
  flip?: boolean;
}

/**
 * @component Icon
 * Renders a Phosphor icon by name.
 *
 * Renders `<i className="ph ph-{name}">` with `role="img"` and the icon name as `aria-label`; the
 * Phosphor icon font must be loaded by the app. Size and color are written inline. Icons whose
 * name contains a `left` or `right` segment point along the reading direction and get the
 * `flip-rtl` utility (from `styles/utilities.scss`), which mirrors them under `dir="rtl"`. Pass
 * `aria-hidden` for a decorative icon next to visible text, or your own `aria-label`. A server
 * component: it has no state and no effects.
 *
 * @arg icon {string} - Phosphor icon name, rendered as `ph-{name}` and used as the default `aria-label`
 * @arg size {string} [1em] - Inline `font-size` of the glyph
 * @arg color {string} [currentColor] - Inline `color` of the glyph
 * @arg flip {boolean} - Overrides the automatic right to left mirror; names with a `left` or `right` segment mirror when not passed
 * @attribute ...rest - Lands on the `i`; `className` is appended to the icon classes; an `aria-label`, `aria-hidden` or `style` passed here wins
 * @example tsx
 *   <Icon icon="arrow-right" />
 * @example tsx
 *   <Icon icon="arrow-right" flip={false} />
 * @example tsx
 *   <Icon icon="house" size="24px" color="var(--wu-brand)" aria-hidden />
 * @since 1.0.0
 */
export function Icon({ icon, size, color, flip, className, ...rest }: IconProps) {
  // Icons named left or right point along the reading direction; `flip` overrides.
  const flips = flip ?? DIRECTIONAL.test(icon ?? '');

  return (
    <i
      style={{ fontSize: size || '1em', color: color || 'currentColor' }}
      role="img"
      aria-label={icon}
      data-test-wu-icon=""
      {...rest}
      className={classNames('ph', `ph-${icon}`, flips && 'flip-rtl', className)}
    />
  );
}
