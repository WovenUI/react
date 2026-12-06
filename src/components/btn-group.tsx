import type { ComponentProps } from 'react';
import { classNames } from '../utils/-class-names';

export interface BtnGroupProps extends ComponentProps<'div'> {
  attached?: boolean;
}

/**
 * @component BtnGroup
 * Lays out a run of buttons, either joined into one bar or spaced in a row.
 *
 * With `attached` the kit `wu-btn-group` joins the buttons with shared borders; pass `active` on
 * the selected `Button` for a toggle bar. Without it the buttons sit in a spaced inline row from
 * core utilities (`flex inline x-center gap-2`). A server component: it has no state and no
 * effects.
 *
 * @renders wu-btn-group
 * @arg attached {boolean} [false] - Kit `wu-btn-group`: one bar with shared borders; omit for a spaced row
 * @block default - The `Button` items, as children
 * @attribute ...rest - Lands on the group element; `className` is appended to the classes
 * @example tsx
 *   <BtnGroup>
 *     <Button text="Left" />
 *     <Button text="Right" />
 *   </BtnGroup>
 * @example tsx
 *   <BtnGroup attached>
 *     <Button text="Day" />
 *     <Button active text="Week" />
 *     <Button text="Month" />
 *   </BtnGroup>
 * @example tsx
 *   <BtnGroup attached>
 *     <Button shape="square" icon="caret-left" aria-label="Previous" />
 *     <Button shape="square" icon="caret-right" aria-label="Next" />
 *   </BtnGroup>
 * @since 1.0.0
 */
export function BtnGroup({ attached, className, ...rest }: BtnGroupProps) {
  return <div data-test-wu-btn-group="" {...rest} className={classNames(attached ? 'wu-btn-group' : 'flex inline x-center gap-2', className)} />;
}
