'use client';

import { forwardRef, type ComponentProps, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { SIZE_MAP, VARIANT_CLASSES, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { Button } from './button';
import { Dropdown } from './dropdown';

const MENU_KEYS = ['Enter', ' ', 'Spacebar', 'ArrowDown', 'ArrowUp'];

type RootProps = Omit<ComponentProps<'div'>, 'onClick' | 'children' | 'onSelect'>;

export interface SplitButtonProps extends RootProps {
  label?: string;
  variant?: 'brand' | 'danger' | 'secondary' | 'subtle' | 'ghost' | 'link' | (string & {});
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  icon?: ReactNode;
  menuLabel?: string;
  disabled?: boolean;
  primaryDisabled?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  children?: ReactNode;
  menu?: ReactNode | ((close: () => void) => ReactNode);
}

// The primary stops the keys the Dropdown root would read as "open the menu", so Enter and Space stay a plain click.
const keepPrimaryKeys = (event: KeyboardEvent) => {
  if (MENU_KEYS.includes(event.key)) {
    event.stopPropagation();
  }
};

/**
 * @component SplitButton
 * One primary action joined to a caret that opens a menu of related actions.
 *
 * Renders a `Dropdown` root with the kit `wu-btn-group` class, holding a `Button` for the primary
 * action and a `wu-btn caret` button for the menu, which opens end-aligned under the group. Enter
 * and Space on the primary stay a plain click and never open the menu. Give each menu item
 * `wu-dropdown-item` and `role="menuitem"`, wrapped in a `role="group"`.
 *
 * @renders wu-btn-group, wu-btn, wu-dropdown
 * @arg label {string} - Primary label when no children are given
 * @arg variant {brand | danger | secondary | subtle | ghost | link} [subtle] - Applied to both halves, as on `Button`
 * @arg size {xs | sm | md | lg | xl} [md] - Applied to both halves; xs renders `sm`, xl renders `lg`
 * @arg icon {string} - Icon of the primary button, as on `Button`
 * @arg menuLabel {string} [More actions] - `aria-label` of the caret button
 * @arg disabled {boolean} [false] - Disables the primary, the caret and the menu
 * @arg primaryDisabled {boolean} [false] - Disables the primary only; the caret and its menu stay usable
 * @callback onClick (event) - Primary button clicked; passed to `Button`, so not called while disabled
 * @block default - Primary label content as children; wins over `label`
 * @block menu - Menu items: a function receiving `close`, or a node
 * @attribute ...rest - Lands on the `wu-btn-group` root; `className` is appended to its classes
 * @state aria-expanded - On the caret: `true` while the menu is open, else `false`, with `aria-haspopup="menu"`
 * @example tsx
 *   <SplitButton
 *     label="Import"
 *     icon="upload-simple"
 *     menuLabel="Import and export"
 *     onClick={runImport}
 *     menu={(close) => (
 *       <div role="group" aria-label="Import and export">
 *         <button type="button" className="wu-dropdown-item" role="menuitem" tabIndex={-1} onClick={() => { close(); exportCsv(); }}>
 *           Export CSV
 *         </button>
 *       </div>
 *     )}
 *   />
 * @example tsx
 *   <SplitButton variant="brand" label="Save" primaryDisabled={saving} onClick={save} menu={(close) => <SaveMenu close={close} />} />
 * @since 1.0.0
 */
export const SplitButton = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, SplitButtonProps>(function SplitButton({ label, variant, size, icon, menuLabel, disabled, primaryDisabled, onClick, children, menu, className, ...rest }, callerRef) {
  const resolvedVariant = variant ?? 'subtle';
  const isDisabled = Boolean(disabled);
  // primaryDisabled blocks the primary alone; the caret and its menu stay usable.
  const isPrimaryDisabled = isDisabled || Boolean(primaryDisabled);
  const caretClasses = ['wu-btn', 'caret', lookup(VARIANT_CLASSES, resolvedVariant), lookup(SIZE_MAP, size)].filter(Boolean).join(' ');

  return (
    // Primary action plus a caret-only button that opens a menu; the menu gets `close`.
    <Dropdown
      placement="end"
      disabled={isDisabled}
      data-test-wu-split-button=""
      {...rest}
      ref={callerRef}
      className={classNames('wu-btn-group', className)}
      trigger={(toggle, isOpen) => (
        <>
          <Button
            variant={resolvedVariant}
            size={size}
            icon={icon}
            disabled={isPrimaryDisabled}
            onClick={onClick}
            text={label}
            data-test-wu-split-button-primary=""
            onKeyDown={keepPrimaryKeys}
          >
            {children}
          </Button>
          <button
            type="button"
            className={caretClasses}
            disabled={isDisabled}
            aria-label={menuLabel ?? 'More actions'}
            aria-haspopup="menu"
            aria-expanded={isOpen ? 'true' : 'false'}
            data-test-wu-split-button-trigger=""
            onClick={toggle}
          />
        </>
      )}
      // Ember always passes a menu block, so the Dropdown is in menu block mode even without one.
      menu={typeof menu === 'function' ? menu : () => menu ?? null}
    />
  );
}), { displayName: 'SplitButton' });
