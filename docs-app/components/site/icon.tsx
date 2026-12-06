import type { ComponentProps } from 'react';
import { icons } from '../../../../../landing/src/components/landing/icons';

// One icon of the main site's set (landing/src/components/landing/icons.ts), drawn as SiteHeader.astro draws it.
export function SiteIcon({ name, className, ...rest }: { name: keyof typeof icons } & ComponentProps<'svg'>) {
  return (
    <svg
      className={className ? `site-icon ${className}` : 'site-icon'}
      viewBox="0 0 256 256"
      width="1em"
      height="1em"
      aria-hidden="true"
      {...rest}
    >
      <path d={icons[name]} fill="currentColor" />
    </svg>
  );
}
