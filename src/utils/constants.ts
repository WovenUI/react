/**
 * @util constants
 * Shared maps from the kit's prop words to `@wovenui/components` modifier classes.
 *
 * `VARIANT_CLASSES` maps a `Button` variant to its kit modifier (ghost renders `quiet`, secondary
 * and subtle render `subtle`; success, warning and info have no kit button equivalent).
 * `VARIANTS` lists the role words of the kit variants, `TAG_MODIFIERS` maps a variant to its tag
 * modifier, and `SIZE_MAP` folds the five size words into the kit's `sm` and `lg` (md and unknown
 * sizes have no entry, so they add no modifier). All four are frozen. `TOOLTIP_ID` is the id of the
 * one tooltip `TooltipHost` renders, which `useTooltip` writes into a trigger's `aria-describedby`.
 *
 * @method lookup (map, key) => string - The map's own value for a string key, else `undefined`, so an unknown word or an inherited name such as `toString` adds no class
 * @example ts
 *   import { VARIANT_CLASSES, SIZE_MAP } from '@wovenui/react';
 *
 *   const classes = ['wu-btn', VARIANT_CLASSES[variant], SIZE_MAP[size]].filter(Boolean).join(' ');
 * @since 1.0.0
 */

// Exported so a split button's caret can match its primary.
export const VARIANT_CLASSES: Readonly<Record<string, string>> = Object.freeze({
  brand: 'brand',
  danger: 'danger',
  secondary: 'subtle',
  subtle: 'subtle',
  ghost: 'quiet',
  link: 'link',
});

// Mirrors $wu-variants in the kit styles; `secondary` is accepted and renders no modifier.
export const VARIANTS: readonly string[] = Object.freeze(['brand', 'success', 'warning', 'danger', 'info']);

export const TAG_MODIFIERS: Readonly<Record<string, string>> = Object.freeze({
  brand: 'brand',
  secondary: 'gray',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
});

export const TOOLTIP_ID = 'wu-tooltip-active';

// Kit sizes are sm, default and lg; xs and xl fold into the nearest.
export const SIZE_MAP: Readonly<Record<string, string>> = Object.freeze({ xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' });

export function lookup(map: Readonly<Record<string, string>>, key: unknown): string | undefined {
  return typeof key === 'string' && Object.hasOwn(map, key) ? map[key] : undefined;
}
