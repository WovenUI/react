'use client';

import { forwardRef, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { TAG_MODIFIERS, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface TagProps extends Omit<ComponentProps<'span'>, 'children'> {
  variant?: 'brand' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | (string & {});
  text?: string;
  closable?: boolean;
  disabled?: boolean;
  removeLabel?: string;
  onClose?: (event: MouseEvent<HTMLButtonElement>) => void;
  children?: ReactNode;
}

/**
 * @component Tag
 * Labels an item with a short category, optionally removable.
 *
 * Renders the kit `wu-tag` as a `span`. With `closable` it adds the kit `wu-tag-remove` button,
 * named "Remove" plus `text` (or "Remove tag" without it) unless `removeLabel` is passed. The
 * component never hides itself; the caller removes the tag from `onClose`. A checkable chip is a
 * plain `button.wu-tag` with `aria-pressed`, written as markup. A client component: it owns the
 * remove click.
 *
 * @renders wu-tag, wu-tag-remove
 * @arg variant {brand | secondary | success | warning | danger | info} - Role modifier of the same name; secondary renders the kit `gray` hue; unknown values render the neutral tag
 * @arg text {string} - Label when no children are given; also names the remove button
 * @arg closable {boolean} [false] - Renders the kit `wu-tag-remove` button after the label
 * @arg disabled {boolean} [false] - Disables the remove button and blocks `onClose`; the tag keeps its look
 * @arg removeLabel {string} - `aria-label` of the remove button; pass it with a children label
 * @callback onClose (event) - Remove button clicked while the tag is not disabled
 * @block default - Label content as children; replaces `text`
 * @attribute ...rest - Lands on the `wu-tag` span; `className` is appended to the kit classes
 * @example tsx
 *   <Tag variant="success" text="Verified" />
 * @example tsx
 *   <Tag variant="info" closable text="Closable" onClose={() => remove('Closable')} />
 * @example tsx
 *   <Tag variant="brand">
 *     <Icon icon="car" /> Parking
 *   </Tag>
 * @since 1.0.0
 */
export const Tag = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLSpanElement, TagProps>(function Tag({ variant, text, closable, disabled, removeLabel, onClose, children, className, ...rest }, callerRef) {
  // Names the tag, so a row of remove buttons is told apart; the children form passes removeLabel.
  const label = removeLabel || (text ? `Remove ${text}` : 'Remove tag');

  return (
    <span data-test-wu-tag="" {...rest} ref={callerRef} className={classNames('wu-tag', lookup(TAG_MODIFIERS, variant), className)}>
      {hasNode(children) ? children : text}
      {closable && (
        <button type="button" className="wu-tag-remove" aria-label={label} disabled={disabled} data-test-wu-tag-remove="" onClick={onClose} />
      )}
    </span>
  );
}), { displayName: 'Tag' });
