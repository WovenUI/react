'use client';

import { forwardRef, useState, type ComponentProps, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content?: ReactNode;
  disabled?: boolean;
  [key: string]: unknown;
}

export interface AccordionEntry extends AccordionItem {
  expanded: boolean;
}

export interface AccordionProps extends Omit<ComponentProps<'div'>, 'children'> {
  items?: AccordionItem[];
  multiple?: boolean;
  defaultExpanded?: string | string[];
  animated?: boolean;
  children?: ReactNode | ((entry: AccordionEntry) => ReactNode);
}

function initialExpandedIds(defaultExpanded: string | string[] | undefined): string[] {
  if (Array.isArray(defaultExpanded)) {
    return defaultExpanded;
  }
  if (defaultExpanded !== undefined && defaultExpanded !== null) {
    return [defaultExpanded];
  }
  return [];
}

/**
 * @component Accordion
 * Shows a stack of collapsible panels, one per item, built on native `details` and `summary`.
 *
 * Open state starts from `defaultExpanded` and is then kept internally, synced from the native
 * `toggle` event. Without `multiple`, opening a panel closes the others. A disabled item keeps
 * its panel closed and is taken out of the tab order.
 *
 * @renders wu-accordion, wu-accordion-item
 * @arg items {array} [[]] - Objects with `id`, `title`, `content` and optional `disabled`; each renders a `wu-accordion-item` element
 * @arg multiple {boolean} [false] - Allows several panels open at once; otherwise opening one closes the rest
 * @arg defaultExpanded {string | array} - Item id, or ids, open on first render; read once, internal state after that
 * @arg animated {boolean} [true] - Kit `animated` modifier; `false` opens and closes instantly
 * @block default - Panel content in every item, replacing `item.content`: a function receiving the item with an added `expanded` flag, or a node
 * @attribute ...rest - Lands on the `wu-accordion` element; `className` is appended to the kit classes
 * @state aria-disabled - Set to `true` on the trigger of a disabled item, together with `tabindex="-1"`; clicks do not toggle it
 * @example tsx
 *   <Accordion items={accordionItems} />
 * @example tsx
 *   <Accordion items={accordionItems} multiple defaultExpanded={['unit-details', 'check-schedule']} />
 * @example tsx
 *   <Accordion items={accordionItems}>{(entry) => <Text size="sm" text={entry.content} />}</Accordion>
 * @since 1.0.0
 */
export const Accordion = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, AccordionProps>(function Accordion({ items, multiple, defaultExpanded, animated, children, className, ...rest }, callerRef) {
  const [expandedIds, setExpandedIds] = useState(() => initialExpandedIds(defaultExpanded));

  const entries: AccordionEntry[] = (items || []).map((item) => ({ ...item, expanded: expandedIds.includes(item.id) }));

  const preventDisabledToggle = (item: AccordionEntry, event: MouseEvent) => {
    if (item.disabled) {
      event.preventDefault();
    }
  };

  // Syncs state from the native toggle; no-op when the DOM already matches, so programmatic closes do not loop.
  const onToggle = (item: AccordionEntry, event: SyntheticEvent<HTMLDetailsElement>) => {
    const open = event.currentTarget.open;
    const isExpanded = expandedIds.includes(item.id);
    if (open === isExpanded) {
      return;
    }
    if (!open) {
      setExpandedIds(expandedIds.filter((id) => id !== item.id));
    } else if (multiple) {
      setExpandedIds([...expandedIds, item.id]);
    } else {
      setExpandedIds([item.id]);
    }
  };

  return (
    <div data-test-wu-accordion="" {...rest} ref={callerRef} className={classNames(animated === false ? 'wu-accordion' : 'wu-accordion animated', className)}>
      {entries.map((entry) => (
        <details
          key={entry.id}
          className="wu-accordion-item"
          open={entry.expanded}
          data-test-wu-accordion-item={entry.id}
          onToggle={(event) => onToggle(entry, event)}
        >
          <summary
            className="wu-accordion-trigger"
            aria-disabled={entry.disabled ? 'true' : undefined}
            tabIndex={entry.disabled ? -1 : undefined}
            data-test-wu-accordion-trigger={entry.id}
            onClick={(event) => preventDisabledToggle(entry, event)}
          >
            {entry.title}
          </summary>
          <div className="wu-accordion-body" data-test-wu-accordion-panel={entry.id}>
            {typeof children === 'function' ? children(entry) : hasNode(children) ? children : entry.content}
          </div>
        </details>
      ))}
    </div>
  );
}), { displayName: 'Accordion' });
