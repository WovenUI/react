import type { ComponentProps } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';

const PRESENCE: Readonly<Record<string, string>> = Object.freeze({
  brand: 'offline',
  secondary: 'offline',
  success: 'online',
  warning: 'away',
  danger: 'busy',
  info: 'offline',
});

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  src?: string;
  alt?: string;
  initials?: string;
  icon?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  square?: boolean;
  status?: 'success' | 'warning' | 'danger' | 'secondary' | 'brand' | 'info' | (string & {});
}

/**
 * @component Avatar
 * Shows a person or entity as an image, initials or a glyph, with an optional presence dot.
 *
 * The first available of `src`, `initials` and `icon` renders. The accessible name is the name
 * plus the presence word (`Nina, online`): on the image as `alt`, otherwise as `aria-label` with
 * `role="img"`. The name is `alt`, falling back to `initials` when there is no image. A server
 * component: it has no state and no effects.
 *
 * @renders wu-avatar
 * @arg src {string} - Image URL; when set, initials and icon are ignored
 * @arg alt {string} - Name of the person; image `alt`, or the `aria-label` when there is no image
 * @arg initials {string} - Text fallback when there is no image; also the accessible name when `alt` is not passed
 * @arg icon {string} - Literal glyph fallback when there is neither image nor initials; hidden from assistive technology
 * @arg size {xs | sm | md | lg | xl} [md] - Kit `sm` or `lg`; xs renders `sm`, xl renders `lg`, md adds no modifier
 * @arg square {boolean} [false] - Kit `tile` modifier: rounded square instead of a circle
 * @arg status {success | warning | danger | secondary | brand | info} - Presence dot: success online, warning away, danger busy; secondary, brand and info offline; unknown values render no dot
 * @attribute ...rest - Lands on the `wu-avatar` element; `className` is appended to the kit classes
 * @state data-status - Kit presence word on the root: `online`, `away`, `busy` or `offline`
 * @state role - `img` on the root when there is no image and an accessible name exists
 * @example tsx
 *   <Avatar src="https://i.pravatar.cc/100?img=12" alt="Nina Petrova" />
 * @example tsx
 *   <Avatar initials="AM" status="success" />
 * @example tsx
 *   <Avatar initials="SQ" size="lg" square />
 * @since 1.0.0
 */
export function Avatar({ src, alt, initials, icon, size, square, status, className, ...rest }: AvatarProps) {
  const hasImage = Boolean(src);
  const hasInitials = !hasImage && Boolean(initials);
  const hasIcon = !hasImage && !hasInitials && Boolean(icon);
  const presence = lookup(PRESENCE, status);
  // Kit contract: the name plus the presence word, as aria-label or image alt.
  const parts = [hasImage ? alt : (alt ?? initials), presence].filter(Boolean);
  const label = parts.length ? parts.join(', ') : undefined;

  return (
    <span
      role={!hasImage && label ? 'img' : undefined}
      aria-label={hasImage ? undefined : label}
      data-status={presence}
      data-test-wu-avatar=""
      {...rest}
      className={classNames('wu-avatar', lookup(SIZE_MAP, size), square && 'tile', className)}
    >
      {hasImage ? (
        <img src={src} alt={label ?? ''} data-test-wu-avatar-image="" />
      ) : hasInitials ? (
        <span data-test-wu-avatar-initials="">{initials}</span>
      ) : hasIcon ? (
        <span aria-hidden="true" data-test-wu-avatar-icon="">
          {icon}
        </span>
      ) : null}
    </span>
  );
}
