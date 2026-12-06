'use client';

import { forwardRef, type ComponentProps, type MouseEvent, type ReactNode, type Ref } from 'react';
import { SIZE_MAP, VARIANT_CLASSES, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { ButtonInner } from './button-inner';

const SHAPE_CLASSES: Readonly<Record<string, string>> = Object.freeze({ circle: 'icon round', square: 'icon' });

type NativeProps = Omit<ComponentProps<'button'>, 'type' | 'onClick' | 'children'> &
  Pick<ComponentProps<'a'>, 'target' | 'rel' | 'download' | 'hrefLang' | 'referrerPolicy'>;

export interface ButtonProps extends NativeProps {
  variant?: 'brand' | 'danger' | 'secondary' | 'subtle' | 'ghost' | 'link' | (string & {});
  subtle?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  shape?: 'square' | 'circle' | (string & {});
  block?: boolean;
  active?: boolean;
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  iconPosition?: 'start' | 'end' | (string & {});
  text?: ReactNode;
  type?: 'button' | 'submit' | 'reset';
  href?: string;
  onClick?: (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  children?: ReactNode;
}

/**
 * @component Button
 * Triggers an action, submits a form, or links to a page.
 *
 * Renders a native `button`, or an `a` with `href`; both share the same inner layout. Loading puts
 * the kit spinner in the icon slot and implies disabled. A client component: it owns the click
 * guard for disabled and loading.
 *
 * @renders wu-btn, wu-spinner
 * @arg variant {brand | danger | secondary | subtle | ghost | link} - Kit modifier: ghost renders `quiet`, secondary and subtle render `subtle`; success, warning, info and unknown values render the default look
 * @arg subtle {boolean} [false] - Adds the kit `subtle` modifier: with brand or danger a tinted fill and border
 * @arg size {xs | sm | md | lg | xl} [md] - Control height; xs renders `sm`, xl renders `lg`, md adds no modifier
 * @arg shape {square | circle} - Icon only: square renders `icon`, circle renders `icon round`; the label is dropped, so pass `aria-label`
 * @arg block {boolean} [false] - Full width through the core `w-full` utility
 * @arg active {boolean} - Sets `aria-pressed` for toggles, button mode only; not passed means no `aria-pressed`
 * @arg loading {boolean} [false] - Shows `wu-spinner sm` in the icon slot, sets `aria-busy` and disables the control
 * @arg disabled {boolean} [false] - Sets `disabled` on a button, `aria-disabled` and `tabIndex={-1}` on a link, and blocks `onClick` and link navigation
 * @arg icon {string} - Lowercase kebab case reads as a Phosphor icon name; any other string renders as a literal glyph; a node is the icon block
 * @arg iconPosition {start | end} [start] - Side of the label the icon renders on; ignored while loading
 * @arg text {string} - Label when no children are given
 * @arg type {button | submit | reset} [button] - Native button type; pass `submit` inside a form
 * @arg href {string} - Renders an `a` instead of a button
 * @callback onClick (event) - Called on click unless disabled or loading; in href mode the link still navigates
 * @block default - Label content as children; wins over `text`
 * @block icon - A node passed as `icon` replaces the built-in icon; the loading spinner still takes its place while `loading` is set
 * @attribute ...rest - Lands on the rendered `button` or `a`; `className` is appended to the kit classes
 * @example tsx
 *   <Button variant="brand" text="Save" />
 * @example tsx
 *   <Button variant="danger" subtle icon="trash" text="Delete" />
 * @example tsx
 *   <Button shape="square" icon="plus" aria-label="Add" />
 * @example tsx
 *   <Button href="/contacts/7" text="Open contact" />
 * @since 1.0.0
 */
export const Button = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button({
  variant,
  subtle,
  size,
  shape,
  block,
  active,
  loading,
  disabled,
  icon,
  iconPosition,
  text,
  type,
  href,
  onClick,
  children,
  className,
  ...rest
}, callerRef) {
  const isLoading = Boolean(loading);
  const isDisabled = Boolean(disabled || loading);
  const classes = classNames(
    // A Set, as in Ember, so `subtle` with the subtle variant appears once.
    [...new Set(['wu-btn', lookup(VARIANT_CLASSES, variant), lookup(SIZE_MAP, size), lookup(SHAPE_CLASSES, shape), subtle && 'subtle', block && 'w-full'])]
      .filter(Boolean)
      .join(' '),
    className,
  );
  const inner = (
    <ButtonInner
      iconName={typeof icon === 'string' ? icon : undefined}
      iconBlock={hasNode(icon) && typeof icon !== 'string' ? icon : undefined}
      loading={isLoading}
      iconAtEnd={iconPosition === 'end' && !isLoading}
      iconOnly={lookup(SHAPE_CLASSES, shape) !== undefined}
      label={hasNode(children) ? children : text}
    />
  );

  const handleClick = (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    // A link has no native disabled state, so a disabled anchor cancels its own navigation.
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  if (href) {
    return (
      // An anchor with href is a link, which supports aria-disabled.
      <a
        href={href}
        aria-busy={isLoading ? 'true' : undefined}
        aria-disabled={isDisabled ? 'true' : undefined}
        tabIndex={isDisabled ? -1 : undefined}
        data-test-wu-button=""
        onClick={handleClick}
        {...(rest as ComponentProps<'a'>)}
        ref={callerRef as Ref<HTMLAnchorElement>}
        className={classes}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type={type || 'button'}
      disabled={isDisabled}
      aria-pressed={active === undefined ? undefined : active ? 'true' : 'false'}
      aria-busy={isLoading ? 'true' : undefined}
      data-test-wu-button=""
      onClick={handleClick}
      {...rest}
      ref={callerRef as Ref<HTMLButtonElement>}
      className={classes}
    >
      {inner}
    </button>
  );
}), { displayName: 'Button' });
