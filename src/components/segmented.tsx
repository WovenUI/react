'use client';

import { forwardRef, useCallback, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { formatCount } from './-count';
import { assignRef } from './-use-native-change';
import { Icon } from './icon';

export interface SegmentedOption {
  id?: string;
  value?: string;
  label?: ReactNode;
  icon?: string;
  count?: number | null;
  disabled?: boolean;
  [key: string]: unknown;
}

export type SegmentedItem = SegmentedOption & { id: string };

type NativeProps = Omit<ComponentProps<'div'>, 'onChange' | 'children'>;

export interface SegmentedProps extends NativeProps {
  options?: readonly SegmentedOption[];
  value?: string | readonly string[];
  multiple?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  iconOnly?: boolean;
  fit?: boolean;
  fill?: boolean;
  locale?: string;
  onChange?: (value: string | string[], option: SegmentedItem) => void;
  icon?: ReactNode | ((option: SegmentedItem) => ReactNode);
}

/**
 * @component Segmented
 * Picks one option, or several, from a short row of segments.
 *
 * Single mode renders native radios sharing one name in a `radiogroup`; `multiple` renders native
 * checkboxes in a `group` and the value is an array. Arrow keys, Home and End move between
 * enabled segments, following the reading direction: single mode moves the value with focus,
 * multiple mode moves focus only, so Space toggles. Without `value` the component keeps its own
 * state; single mode starts on the first enabled option, multiple mode with none raised. Icons and
 * labels sit in `wu-segmented-icon` and `wu-segmented-label` spans, which only this package sets;
 * an option `count` renders a `wu-badge`, grouped for `locale`; give it to every option of a set or
 * to none. A client component: it owns the uncontrolled value and the arrow keys.
 *
 * @renders wu-segmented, wu-segmented-item, wu-segmented-input, wu-badge
 * @arg options {array} [[]] - Objects with `id` (or `value`), `label`, and optional `icon` (Phosphor name), `count` and `disabled`
 * @arg value {string | array} - Controlled value: one id, or an array of ids with `multiple`; omit for uncontrolled mode
 * @arg multiple {boolean} [false] - Several segments can be raised at once; the value is an array
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg`; xs renders `sm`, xl renders `lg`
 * @arg iconOnly {boolean} [false] - Labels get `sr-only`; each segment keeps its label as a `title`
 * @arg fit {boolean} [false] - Kit `fit` modifier: each segment as wide as its label instead of equal widths
 * @arg fill {boolean} [false] - Adds the core `w-full` utility so segments split the width; otherwise the control sizes to its content, also under a flex parent
 * @arg locale {string} - Locale for grouping option counts; defaults to the browser language
 * @callback onChange (value, option) - Single mode: the chosen id; multiple mode: the next array of ids; the option object second
 * @block icon - A node, or a function receiving the option; replaces the Phosphor icon drawn from `option.icon`
 * @attribute ...rest - Lands on the `wu-segmented` element; `className` is appended to the kit classes; an `onKeyDown` passed here runs after the arrow keys
 * @state role - `radiogroup` in single mode, `group` in multiple mode
 * @example tsx
 *   <Segmented options={views} value={view} onChange={setView} />
 * @example tsx
 *   <Segmented options={views} value={view} onChange={setView} iconOnly />
 * @example tsx
 *   <Segmented options={amenities} value={selected} onChange={setSelected} multiple />
 * @since 1.0.0
 */
export const Segmented = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, SegmentedProps>(function Segmented({
  options,
  value,
  multiple,
  size,
  iconOnly,
  fit,
  fill,
  locale,
  onChange,
  icon,
  className,
  onKeyDown,
  ...rest
}, callerRef) {
  const name = `wu-segmented-${useId()}`;
  const [internalValue, setInternalValue] = useState<string | string[] | undefined>(undefined);
  const root = useRef<HTMLDivElement | null>(null);
  const setRoot = useCallback(
    (element: HTMLDivElement | null) => {
      root.current = element;
      assignRef(callerRef, element);
    },
    [callerRef],
  );

  const isMultiple = Boolean(multiple);
  // Accepts `id` or `value` as the key so it drops into either existing convention.
  const normalized: SegmentedItem[] = (options || []).map((option) => ({ ...option, id: (option.id ?? option.value) as string }));
  const enabledOptions = normalized.filter((option) => !option.disabled);

  // Controlled when value is passed; multiple mode holds an array value.
  const raw = value !== undefined ? value : internalValue;
  const currentList: readonly string[] = Array.isArray(raw) ? raw : [];
  const currentId = (raw as string | undefined) ?? enabledOptions[0]?.id;

  const select = (option: SegmentedItem) => {
    if (isMultiple) {
      const next = currentList.includes(option.id) ? currentList.filter((id) => id !== option.id) : [...currentList, option.id];
      setInternalValue(next);
      onChange?.(next, option);
      return;
    }

    setInternalValue(option.id);
    onChange?.(option.id, option);
  };

  const handleKeydown = (event: KeyboardEvent<HTMLDivElement>) => {
    const enabled = enabledOptions;
    if (!enabled.length) {
      return;
    }

    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();

    // Multiple mode has no "current": arrows walk from the focused segment.
    const focused = root.current?.querySelector('.wu-segmented-input:focus');
    const focusedId = focused?.getAttribute('data-segment-id');
    const from = isMultiple ? focusedId : currentId;
    const currentIndex = enabled.findIndex((option) => String(option.id) === String(from));

    // Arrows follow the reading direction.
    const rtl = document.documentElement.dir === 'rtl';
    const forwardKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backwardKey = rtl ? 'ArrowRight' : 'ArrowLeft';

    let nextIndex = currentIndex;
    if (event.key === forwardKey) {
      nextIndex = (currentIndex + 1) % enabled.length;
    } else if (event.key === backwardKey) {
      nextIndex = (currentIndex - 1 + enabled.length) % enabled.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else {
      nextIndex = enabled.length - 1;
    }

    const next = enabled[nextIndex]!;
    // Single-select moves the value with focus; multi-select only moves focus, so Space can toggle.
    if (!isMultiple) {
      select(next);
    }
    root.current?.querySelector<HTMLElement>(`[data-segment-id="${next.id}"]`)?.focus();
  };

  // The CSS kit has no fill modifier; core's `w-full` stretches the grid, `self-start` stops a flex parent stretching it.
  const classes = classNames('wu-segmented', lookup(SIZE_MAP, size), fit && 'fit', fill ? 'w-full' : 'self-start', className);
  const hasIconBlock = typeof icon === 'function' || hasNode(icon);

  return (
    <div
      role={isMultiple ? 'group' : 'radiogroup'}
      data-test-wu-segmented=""
      {...rest}
      ref={setRoot}
      className={classes}
      onKeyDown={(event) => {
        handleKeydown(event);
        onKeyDown?.(event);
      }}
    >
      {normalized.map((option) => {
        const active = isMultiple ? currentList.includes(option.id) : option.id === currentId;
        const countLabel = formatCount(option.count, locale);
        return (
          <label
            key={option.id}
            className="wu-segmented-item gap-2"
            title={iconOnly && typeof option.label === 'string' ? option.label : undefined}
            data-test-wu-segmented-item={option.id}
          >
            <input
              type={isMultiple ? 'checkbox' : 'radio'}
              className="wu-segmented-input"
              name={name}
              value={option.id}
              checked={active}
              disabled={option.disabled}
              data-segment-id={option.id}
              onChange={() => select(option)}
            />
            {hasIconBlock ? (
              <span className="wu-segmented-icon" aria-hidden="true">
                {typeof icon === 'function' ? icon(option) : icon}
              </span>
            ) : option.icon ? (
              <span className="wu-segmented-icon" aria-hidden="true">
                <Icon icon={option.icon} />
              </span>
            ) : null}
            <span className={classNames('wu-segmented-label', iconOnly && 'sr-only')}>{option.label}</span>
            {countLabel ? (
              <span className="wu-badge" data-test-wu-segmented-count={option.id}>
                {countLabel}
              </span>
            ) : null}
          </label>
        );
      })}
    </div>
  );
}), { displayName: 'Segmented' });
