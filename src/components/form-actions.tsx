import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';

export interface FormActionsProps extends ComponentProps<'div'> {
  align?: 'end' | 'between' | (string & {});
}

/**
 * @component FormActions
 * Lines up the buttons at the end of a form.
 *
 * The kit aligns the row at the start by default. The kit has no space-between modifier, so
 * `align="between"` adds the core `flex between` utilities. A server component: it has no state
 * and no effects.
 *
 * @renders wu-form-actions
 * @arg align {end | between} - end adds the kit `trailing` modifier; between adds core `flex between`; other values keep the start alignment
 * @block default - The buttons, as children
 * @attribute ...rest - Lands on the `wu-form-actions` element; `className` is appended to the kit classes
 * @example tsx
 *   <FormActions align="end">
 *     <Button text="Cancel" />
 *     <Button variant="brand" type="submit" text="Save" />
 *   </FormActions>
 * @example tsx
 *   <FormActions align="between">
 *     <Button variant="ghost" text="Delete" />
 *     <Button variant="brand" text="Save changes" />
 *   </FormActions>
 * @since 1.0.0
 */
export function FormActions({ align, className, ...rest }: FormActionsProps) {
  return (
    <div
      data-test-wu-form-actions=""
      {...rest}
      className={classNames('wu-form-actions', align === 'end' && 'trailing', align === 'between' && 'flex between', className)}
    />
  );
}
