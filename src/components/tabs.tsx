'use client';

import { forwardRef, useCallback, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react';
import { lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { assignRef } from './-use-native-change';
import { Icon } from './icon';

// Kit has no pills or sizes: pills maps to boxed, size is ignored.
const VARIANT_CLASSES: Readonly<Record<string, string>> = Object.freeze({ enclosed: 'card', pills: 'boxed' });

// Switcher badge text; null when the item defines no count, so 0 still renders.
function formatCount(count: number | null | undefined, locale: string | undefined): string | null {
  if (count === undefined || count === null) return null;
  return new Intl.NumberFormat(locale || navigator.language).format(count);
}

export interface TabItem {
  id: string;
  label: ReactNode;
  icon?: string;
  count?: number | null;
  disabled?: boolean;
  [key: string]: unknown;
}

export interface TabsProps extends Omit<ComponentProps<'div'>, 'children' | 'onChange'> {
  tabs?: TabItem[];
  activeTab?: string;
  variant?: 'underline' | 'pills' | 'enclosed' | (string & {});
  vertical?: boolean;
  locale?: string;
  onChange?: (tabId: string, tab: TabItem) => void;
  icon?: ReactNode | ((tab: TabItem) => ReactNode);
  children?: ReactNode | ((tabId: string | undefined) => ReactNode);
}

/**
 * @component Tabs
 * Switches between views with a tab list and one panel, controlled or uncontrolled.
 *
 * Renders the kit `wu-tabs` with a `wu-tabs-list` of `wu-tabs-tab` buttons and, only when children
 * are given, one `wu-tabs-panel`. With `activeTab` the caller owns the state; without it the
 * component starts on the first enabled tab and keeps its own. Arrow keys, Home and End move
 * between enabled tabs with a roving `tabindex`; horizontal arrows follow the document direction.
 * A tab `count` renders a kit `wu-badge` grouped for `locale`; give it to every tab of a set or to
 * none.
 *
 * @renders wu-tabs, wu-tabs-list, wu-tabs-tab, wu-tabs-panel, wu-badge
 * @arg tabs {array} [[]] - Objects with `id`, `label` and optional `icon` (Phosphor name), `count` and `disabled`; omitted renders an empty list
 * @arg activeTab {string} - Controlled active id; omit for uncontrolled mode, which starts on the first enabled tab
 * @arg variant {underline | pills | enclosed} - Kit style: pills renders `boxed`, enclosed renders `card`; underline and other values render the default line
 * @arg vertical {boolean} [false] - Kit `vertical` modifier: tab list at the inline start; up and down arrows replace left and right
 * @arg locale {string} - Locale for the count badges; defaults to the browser language
 * @callback onChange (tabId, tab) - A tab was selected by click or keyboard; also fires in uncontrolled mode
 * @block default - Panel content in the kit `wu-tabs-panel`: a function receiving the active tab id, or a node; without children only the tab list renders and tabs carry no `aria-controls`
 * @block icon - Replaces the Phosphor icon drawn from `tab.icon` in every tab: a function receiving the tab, or a node
 * @attribute ...rest - Lands on the `wu-tabs` root; `className` is appended to the kit classes
 * @state aria-selected - "true" on the active tab and "false" on the others; only the active tab has `tabindex="0"`
 * @state aria-orientation - On the tab list: vertical with `vertical`, else horizontal
 * @example tsx
 *   <Tabs tabs={unitTabs} activeTab={activeUnitTab} onChange={setActiveUnitTab}>
 *     {(tabId) => (tabId === 'overview' ? <Text text="Unit 1204, Riverside Tower, currently leased." /> : <Text text="Leased to Carlos Rivera, $8,500/month." />)}
 *   </Tabs>
 * @example tsx
 *   <Tabs tabs={plainTabs}>{(tabId) => <Text text={`Active: ${tabId}`} />}</Tabs>
 * @example tsx
 *   <Tabs tabs={unitTabs} variant="pills" activeTab={activeUnitTab} onChange={setActiveUnitTab} />
 * @since 1.0.0
 */
export const Tabs = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, TabsProps>(function Tabs({ tabs, activeTab, variant, vertical, locale, onChange, icon, children, className, ...rest }, callerRef) {
  const rootId = `wu-tabs-${useId()}`;
  const panelId = `${rootId}-panel`;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const setRoot = useCallback(
    (element: HTMLDivElement | null) => {
      rootRef.current = element;
      assignRef(callerRef, element);
    },
    [callerRef],
  );
  const [internalActiveTab, setInternalActiveTab] = useState<string | undefined>(undefined);

  const list = tabs || [];
  const enabledTabs = list.filter((tab) => !tab.disabled);
  // Controlled when activeTab is passed, uncontrolled otherwise.
  const currentTab = activeTab !== undefined ? activeTab : (internalActiveTab ?? enabledTabs[0]?.id);
  const hasPanel = hasNode(children as ReactNode) || typeof children === 'function';

  const selectTab = (tab: TabItem) => {
    setInternalActiveTab(tab.id);
    onChange?.(tab.id, tab);
  };

  const handleKeydown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!enabledTabs.length) {
      return;
    }

    // Horizontal arrows follow the reading direction.
    const rtl = document.documentElement.dir === 'rtl';
    const forwardKey = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const backwardKey = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';

    if (![forwardKey, backwardKey, 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();

    const currentIndex = enabledTabs.findIndex((tab) => tab.id === currentTab);
    let nextIndex = currentIndex;

    if (event.key === forwardKey) {
      nextIndex = (currentIndex + 1) % enabledTabs.length;
    } else if (event.key === backwardKey) {
      nextIndex = (currentIndex - 1 + enabledTabs.length) % enabledTabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else {
      nextIndex = enabledTabs.length - 1;
    }

    const nextTab = enabledTabs[nextIndex]!;
    selectTab(nextTab);
    rootRef.current?.querySelector<HTMLElement>(`[data-tab-id="${nextTab.id}"]`)?.focus();
  };

  return (
    <div ref={setRoot} data-test-wu-tabs="" {...rest} className={classNames('wu-tabs', lookup(VARIANT_CLASSES, variant), vertical && 'vertical', className)}>
      <div className="wu-tabs-list" role="tablist" aria-orientation={vertical ? 'vertical' : 'horizontal'} onKeyDown={handleKeydown}>
        {list.map((tab) => {
          const active = tab.id === currentTab;
          const countLabel = formatCount(tab.count, locale);
          return (
            <button
              key={tab.id}
              type="button"
              className="wu-tabs-tab"
              role="tab"
              id={`${rootId}-tab-${tab.id}`}
              aria-selected={active ? 'true' : 'false'}
              aria-controls={hasPanel ? panelId : undefined}
              disabled={tab.disabled}
              tabIndex={active ? 0 : -1}
              data-tab-id={tab.id}
              data-test-wu-tabs-trigger={tab.id}
              onClick={() => selectTab(tab)}
            >
              {typeof icon === 'function' ? icon(tab) : hasNode(icon) ? icon : tab.icon ? <Icon icon={tab.icon} aria-hidden="true" /> : null}
              <span>{tab.label}</span>
              {countLabel !== null && (
                <span className="wu-badge" data-test-wu-tabs-count={tab.id}>
                  {countLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {hasPanel && (
        <div
          className="wu-tabs-panel"
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${rootId}-tab-${currentTab}`}
          tabIndex={0}
          data-test-wu-tabs-panel={currentTab}
        >
          {typeof children === 'function' ? children(currentTab) : children}
        </div>
      )}
    </div>
  );
}), { displayName: 'Tabs' });
