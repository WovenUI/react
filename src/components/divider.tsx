import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface DividerProps extends Omit<ComponentProps<'hr'>, 'children'> {
  label?: string;
  dashed?: boolean;
  vertical?: boolean;
  children?: ReactNode;
}

/**
 * @component Divider
 * Separates content with a horizontal or vertical rule, optionally with a centered label.
 *
 * Without a label or children it renders an `hr`. With `label` or children it renders a `div`
 * holding the label in a `span` between two lines; the label always sits centered. The markup
 * keeps no whitespace inside the element, because the kit keys on `:empty`. `labelPosition` has no
 * kit equivalent and is not a prop. A server component: it has no state and no effects.
 *
 * @renders wu-divider
 * @arg label {string} - Centered text between two lines when no children are given; renders a `div` instead of an `hr`
 * @arg dashed {boolean} [false] - Kit `dashed` modifier, also on the lines beside a label
 * @arg vertical {boolean} [false] - Sets `aria-orientation="vertical"` on the `hr`; the kit stretches it to the row height. Ignored on a labeled divider
 * @block default - Label content as children; wins over `label`
 * @attribute ...rest - Lands on the `hr`, or on the labeled `div`; `className` is appended to the kit classes
 * @state aria-orientation - `vertical` on the `hr` while `vertical` is set
 * @example tsx
 *   <Divider />
 * @example tsx
 *   <Divider label="OR" dashed />
 * @example tsx
 *   <Divider><Icon icon="clock" /> Earlier today</Divider>
 * @example tsx
 *   <span className="wu-text sm">Start</span>
 *   <Divider vertical />
 *   <span className="wu-text sm">End</span>
 * @since 1.0.0
 */
export function Divider({ label, dashed, vertical, children, className, ...rest }: DividerProps) {
  const classes = classNames('wu-divider', dashed && 'dashed', className);

  if (hasNode(children) || label) {
    return (
      <div data-test-wu-divider="" {...(rest as ComponentProps<'div'>)} className={classes}>
        <span data-test-wu-divider-label="">{hasNode(children) ? children : label}</span>
      </div>
    );
  }

  return <hr aria-orientation={vertical ? 'vertical' : undefined} data-test-wu-divider="" {...rest} className={classes} />;
}
