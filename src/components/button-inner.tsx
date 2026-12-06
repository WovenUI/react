import type { ReactNode } from 'react';
import { Icon } from './icon';

export interface ButtonInnerProps {
  /** A string icon: a Phosphor name or a literal glyph. */
  iconName?: string;
  /** A node passed as `icon`: the icon block. */
  iconBlock?: ReactNode;
  loading: boolean;
  iconAtEnd: boolean;
  iconOnly: boolean;
  label: ReactNode;
}

// Lowercase kebab reads as a Phosphor name; anything else is a literal glyph.
const PHOSPHOR = /^[a-z0-9-]+$/;

// Shared by the button and anchor modes, so they cannot drift apart. Documented under Button.
export function ButtonInner({ iconName, iconBlock, loading, iconAtEnd, iconOnly, label }: ButtonInnerProps) {
  const showIcon = iconBlock !== undefined || Boolean(iconName) || loading;
  const icon = (
    <span aria-hidden="true" data-test-wu-button-icon="">
      {iconBlock !== undefined ? iconBlock : PHOSPHOR.test(iconName ?? '') ? <Icon icon={iconName} /> : iconName}
    </span>
  );

  return (
    <>
      {showIcon && !iconAtEnd && (loading ? <span className="wu-spinner sm" aria-hidden="true" data-test-wu-button-icon="" /> : icon)}
      {!iconOnly && label}
      {showIcon && iconAtEnd && icon}
    </>
  );
}
