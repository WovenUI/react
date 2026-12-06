import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';

export interface InputGroupProps extends Omit<ComponentProps<'div'>, 'children'> {
  prepend?: ReactNode;
  append?: ReactNode;
  // The CSS kit input group has no sizes, so `size` is accepted and ignored.
  size?: string;
  children?: ReactNode;
}

/**
 * @component InputGroup
 * Joins a control with text addons before or after it, such as a currency or a URL scheme.
 *
 * The kit input group has no sizes: size the inner control, and the addons stretch to the row. A
 * server component: it has no state and no effects.
 *
 * @renders wu-input-group, wu-input-group-text
 * @arg prepend {string} - `wu-input-group-text` addon before the control
 * @arg append {string} - `wu-input-group-text` addon after the control
 * @block default - The control, usually an `Input`, as children
 * @attribute ...rest - Lands on the `wu-input-group` element; `className` is appended to the kit class
 * @example tsx
 *   <InputGroup prepend="https://">
 *     <Input placeholder="your-domain.com" />
 *   </InputGroup>
 * @example tsx
 *   <InputGroup prepend="$" append=".00">
 *     <Input size="sm" value={rent} onInput={setRent} />
 *   </InputGroup>
 * @since 1.0.0
 */
export function InputGroup({ prepend, append, size: _size, children, className, ...rest }: InputGroupProps) {
  return (
    <div data-test-wu-input-group="" {...rest} className={classNames('wu-input-group', className)}>
      {prepend ? (
        <span className="wu-input-group-text" data-test-wu-input-group-prepend="">
          {prepend}
        </span>
      ) : null}
      {children}
      {append ? (
        <span className="wu-input-group-text" data-test-wu-input-group-append="">
          {append}
        </span>
      ) : null}
    </div>
  );
}
