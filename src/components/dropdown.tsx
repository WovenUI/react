'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Store } from '../services/-store';
import { useLayer } from '../services/layer';
import { SIZE_MAP, lookup } from '../utils/constants';
import { classNames } from '../utils/-class-names';
import { hasNode } from '../utils/-nodes';
import { resolveStatus } from './-field-status';
import { useAnchor } from './-use-anchor';
import { POPOVER_MANUAL } from './-popover-attribute';
import { assignRef } from './-use-native-change';
import { Input } from './input';

const ALIGNMENTS = ['start', 'center', 'end'];

const CREATE_VALUE = '__wu_dropdown_create__';
const TRIGGER_FOCUSABLE = 'input, button, [tabindex]';

export interface DropdownOptionObject {
  value?: unknown;
  id?: unknown;
  label?: ReactNode;
  group?: string | null;
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  separator?: boolean;
  item?: unknown;
  [key: string]: unknown;
}

export type DropdownEntry = string | number | DropdownOptionObject;

// An option as the component sees it; `item` is the caller's original entry.
export interface DropdownOption {
  value: unknown;
  label: ReactNode;
  group: string | null;
  icon: ReactNode;
  danger: boolean;
  disabled: boolean;
  separator: boolean;
  item?: unknown;
  isCreate?: boolean;
}

interface Row {
  option: DropdownOption;
  index: number;
  id: string;
  selected: boolean;
  highlighted: boolean;
}

type SectionRow = Row | { separator: true };

interface Section {
  group: string | null;
  rows: SectionRow[];
}

export interface DropdownProps extends Omit<ComponentProps<'div'>, 'onSelect'> {
  options?: DropdownEntry[];
  value?: unknown;
  selectedLabel?: string;
  placeholder?: string;
  ariaLabel?: string;
  placement?: 'up' | 'end' | (string & {});
  align?: 'start' | 'center' | 'end' | (string & {});
  optionsAlign?: 'start' | 'center' | 'end' | (string & {});
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  disabled?: boolean;
  status?: 'error' | 'warning' | 'success' | (string & {});
  invalid?: boolean;
  valid?: boolean;
  searchable?: boolean;
  searchThreshold?: number;
  searchPlaceholder?: string;
  filter?: (options: DropdownOption[], term: string) => DropdownOption[];
  filterable?: boolean;
  remote?: boolean;
  minChars?: number;
  searchDebounce?: number;
  searchOnOpen?: boolean;
  allowCreate?: boolean;
  promptText?: string;
  emptyText?: string;
  onSelect?: (value: unknown, option: unknown) => void;
  onSearch?: (term: string) => Promise<DropdownEntry[] | null | undefined> | DropdownEntry[] | null | undefined;
  onCreate?: (term: string) => Promise<DropdownOptionObject | null | undefined> | DropdownOptionObject | null | undefined;
  onClear?: () => void;
  onOpen?: () => void;
  trigger?: ReactNode | ((toggle: () => void, isOpen: boolean) => ReactNode);
  menu?: ReactNode | ((close: () => void) => ReactNode);
}

const isRow = (row: SectionRow): row is Row => !('separator' in row);

// The Ember component's state and actions, read and changed outside React's render cycle by
// document listeners, timers and promises; every change calls notify(), which re-renders.
class DropdownModel extends Store {
  args: DropdownProps = {};
  menuId: string;

  isOpen = false;
  searchText = '';
  highlightedIndex = -1;
  internalValue: unknown = undefined;
  remoteOptions: DropdownEntry[] = [];
  isSearching = false;
  isCreating = false;

  rootElement: HTMLElement | null = null;
  menuElement: HTMLElement | null = null;
  searchTimer: ReturnType<typeof setTimeout> | null = null;
  searchSeq = 0;
  // The first page from searchOnOpen is fetched once per instance; typed terms always hit onSearch.
  browseCache: DropdownEntry[] | null = null;
  destroyed = false;
  #tasks = new Set<ReturnType<typeof setTimeout>>();

  constructor(menuId: string) {
    super();
    this.menuId = menuId;
  }

  changed(): void {
    this.notify();
  }

  // Ember's runTask: dropped when the component is destroyed.
  runTask(task: () => void, ms: number): ReturnType<typeof setTimeout> {
    const timer = setTimeout(() => {
      this.#tasks.delete(timer);
      task();
    }, ms);
    this.#tasks.add(timer);
    return timer;
  }

  cancelTask(timer: ReturnType<typeof setTimeout>): void {
    clearTimeout(timer);
    this.#tasks.delete(timer);
  }

  destroy(): void {
    this.destroyed = true;
    for (const timer of this.#tasks) clearTimeout(timer);
    this.#tasks.clear();
  }

  get hasTriggerBlock(): boolean {
    return hasNode(this.args.trigger as ReactNode) || typeof this.args.trigger === 'function';
  }

  get hasMenuBlock(): boolean {
    return hasNode(this.args.menu as ReactNode) || typeof this.args.menu === 'function';
  }

  // The menu lives on .wu-layer; these map the kit's placement words to the anchor.
  get anchorPlacement(): string {
    return this.args.placement === 'up' ? 'top' : 'bottom';
  }

  get anchorAlign(): string {
    return this.args.placement === 'end' ? 'end' : 'start';
  }

  // Select-like dropdowns keep the menu at least as wide as the trigger.
  get matchWidth(): boolean {
    return ALIGNMENTS.includes(this.args.align as string);
  }

  // Controlled when value is passed; otherwise falls back to internal state after a pick.
  get currentValue(): unknown {
    return this.args.value !== undefined ? this.args.value : this.internalValue;
  }

  get align(): string | undefined {
    return ALIGNMENTS.includes(this.args.align as string) ? this.args.align : undefined;
  }

  // Independent of the trigger: a menu can center options while a select keeps them at start.
  get optionsAlign(): string | undefined {
    return ALIGNMENTS.includes(this.args.optionsAlign as string) ? this.args.optionsAlign : undefined;
  }

  // status (`error | warning | success`, invalid and valid aliases) lands on the trigger button,
  // or on the filter input when filterable.
  get status() {
    return resolveStatus(this.args);
  }

  get triggerClasses(): string {
    const size = lookup(SIZE_MAP, this.args.size);
    return size ? `wu-select ${size}` : 'wu-select';
  }

  get emptyOnly(): boolean {
    return !this.hasResults && !this.showSearch;
  }

  optionId(index: number): string {
    return `${this.menuId}-${index}`;
  }

  // The listbox id while it is rendered, so aria-controls never points at a missing element.
  get listboxId(): string | undefined {
    return this.isOpen && this.hasResults ? this.menuId : undefined;
  }

  get activeDescendant(): string | undefined {
    if (!this.isOpen || this.highlightedIndex < 0) {
      return undefined;
    }
    return this.optionId(this.highlightedIndex);
  }

  get optionSource(): DropdownEntry[] {
    if (!this.args.remote) {
      return this.args.options || [];
    }
    const pinned = this.pinnedCurrent;
    return pinned ? [pinned, ...this.remoteOptions] : this.remoteOptions;
  }

  // The first page loaded on open may not hold the current pick, so it is listed on top.
  get pinnedCurrent(): DropdownOptionObject | null {
    const value = this.args.value;
    if (
      !this.args.searchOnOpen ||
      this.searchText.trim() ||
      value === null ||
      value === undefined ||
      !this.args.selectedLabel ||
      this.remoteOptions.some((o) => (o as DropdownOptionObject)?.value === value)
    ) {
      return null;
    }
    return { value, label: this.args.selectedLabel, isCurrentPick: true };
  }

  // Ember's @cached: recomputed only when one of the inputs changed, so a caller's filter runs once per term.
  #memos = new Map<string, { deps: unknown[]; value: unknown }>();

  memo<T>(name: string, deps: unknown[], compute: () => T): T {
    const hit = this.#memos.get(name);
    if (hit && hit.deps.length === deps.length && hit.deps.every((dep, i) => Object.is(dep, deps[i]))) {
      return hit.value as T;
    }
    const value = compute();
    this.#memos.set(name, { deps, value });
    return value;
  }

  // Accepts {value, label, group, icon, danger, disabled} objects or plain strings.
  get normalizedOptions(): DropdownOption[] {
    const { remote, options, searchOnOpen, value, selectedLabel } = this.args;
    const deps = [remote, options, this.remoteOptions, searchOnOpen, value, selectedLabel, Boolean(this.searchText.trim())];
    return this.memo('normalizedOptions', deps, () => this.normalize());
  }

  normalize(): DropdownOption[] {
    return this.optionSource.map((entry) => {
      const isObject = entry !== null && typeof entry === 'object';
      const object = entry as DropdownOptionObject;
      const value = isObject ? object.value : entry;
      return {
        value,
        label: isObject ? (object.label ?? (value as ReactNode)) : entry,
        group: isObject ? (object.group ?? null) : null,
        icon: isObject ? (object.icon ?? null) : null,
        danger: isObject ? Boolean(object.danger) : false,
        disabled: isObject ? Boolean(object.disabled) : false,
        // { separator: true } renders a divider instead of a clickable item.
        separator: isObject ? Boolean(object.separator) : false,
        item: isObject ? (object.item ?? object) : entry,
      };
    });
  }

  // Separators are decoration: they must never be selectable or land under the keyboard cursor.
  get matchedOptions(): DropdownOption[] {
    const deps = [this.normalizedOptions, this.searchText, this.args.remote, this.args.filter];
    return this.memo('matchedOptions', deps, () => this.match());
  }

  match(): DropdownOption[] {
    const term = this.searchText.trim().toLowerCase();
    const all = this.normalizedOptions.filter((o) => !o.separator);
    // filter(options, term) replaces the built-in substring match for local options.
    let matched = all.slice();
    if (term && !this.args.remote) {
      matched = this.args.filter
        ? this.args.filter(all, term)
        : all.filter((o) => String(o.label).toLowerCase().includes(term) || String(o.group ?? '').toLowerCase().includes(term));
    }

    if (!matched.some((o) => o.group)) {
      return matched;
    }

    // Keep same-group entries contiguous so the flat keyboard index matches the visual order.
    const order: string[] = [];
    const byGroup = new Map<string, DropdownOption[]>();
    matched.forEach((o) => {
      const key = o.group || '';
      if (!byGroup.has(key)) {
        byGroup.set(key, []);
        order.push(key);
      }
      byGroup.get(key)!.push(o);
    });
    return order.flatMap((key) => byGroup.get(key)!);
  }

  get minChars(): number {
    return this.args.minChars ?? 1;
  }

  get createRow(): DropdownOption | null {
    if (!this.args.allowCreate) {
      return null;
    }
    const term = this.searchText.trim();
    if (!term || term.length < this.minChars || this.isSearching) {
      return null;
    }
    const exists = this.normalizedOptions.some((o) => String(o.label).trim().toLowerCase() === term.toLowerCase());
    if (exists) {
      return null;
    }
    return {
      value: CREATE_VALUE,
      label: this.isCreating ? 'Creating...' : `Add "${term}"`,
      group: null,
      icon: null,
      danger: false,
      disabled: this.isCreating,
      separator: false,
      isCreate: true,
    };
  }

  get filteredOptions(): DropdownOption[] {
    const row = this.createRow;
    return row ? [row, ...this.matchedOptions] : this.matchedOptions;
  }

  row(option: DropdownOption, index: number): Row {
    return {
      option,
      index,
      id: this.optionId(index),
      selected: option.value === this.currentValue,
      highlighted: index === this.highlightedIndex,
    };
  }

  // Separators only make sense in the unfiltered, ungrouped list order.
  get keepsSeparators(): boolean {
    if (this.args.remote || this.args.allowCreate || this.args.filterable) {
      return false;
    }
    return !this.searchText.trim() && !this.normalizedOptions.some((o) => o.group);
  }

  // Flat index is assigned here so keyboard nav and rendering agree.
  get sections(): Section[] {
    if (this.keepsSeparators) {
      let index = -1;
      const rows = this.normalizedOptions.map((option): SectionRow => {
        if (option.separator) {
          return { separator: true };
        }
        index += 1;
        return this.row(option, index);
      });
      return [{ group: null, rows }];
    }
    const groups: Section[] = [];
    let current: Section | null = null;
    this.filteredOptions.forEach((option, index) => {
      const name = option.group || null;
      if (!current || current.group !== name) {
        current = { group: name, rows: [] };
        groups.push(current);
      }
      current.rows.push(this.row(option, index));
    });
    return groups;
  }

  get showSearch(): boolean {
    if (this.args.filterable || this.args.searchable === false) {
      return false;
    }
    const threshold = this.args.searchThreshold ?? 8;
    return this.normalizedOptions.length > threshold;
  }

  get hasResults(): boolean {
    return this.filteredOptions.length > 0;
  }

  get selectedLabel(): ReactNode {
    const match = this.normalizedOptions.find((o) => o.value === this.currentValue);
    if (match) {
      return match.label;
    }
    return this.args.selectedLabel ?? '';
  }

  // An empty-valued pick is a placeholder-like "All ..." option, so it gets no title.
  get triggerTitle(): string | undefined {
    const value = this.currentValue;
    if (value === '' || value === null || value === undefined) {
      return undefined;
    }
    return this.selectedLabel ? String(this.selectedLabel) : undefined;
  }

  get triggerLabel(): ReactNode {
    return this.selectedLabel || (this.args.placeholder ?? 'Select...');
  }

  get inputValue(): string {
    return this.isOpen ? this.searchText : String(this.selectedLabel);
  }

  // While open the input holds the search, so the current pick shows as the placeholder.
  get filterPlaceholder(): string {
    if (this.isOpen && this.selectedLabel) {
      return String(this.selectedLabel);
    }
    return this.args.placeholder ?? 'Search...';
  }

  get emptyText(): string {
    if (this.isSearching) {
      return 'Searching...';
    }
    if (this.args.remote && !this.searchText.trim() && !this.args.searchOnOpen) {
      return this.args.promptText ?? 'Type to search';
    }
    return this.args.emptyText ?? 'No results found';
  }

  registerRoot = (element: HTMLElement | null): void => {
    this.rootElement = element;
  };

  registerMenu(element: HTMLElement): void {
    this.menuElement = element;
    // Shown before the anchor measures it; kit open styles key on :popover-open.
    if (element.hasAttribute('popover')) element.showPopover?.();
  }

  forgetMenu(): void {
    this.menuElement = null;
  }

  // Options are not focusable; a press on one must not move focus off the trigger or search box.
  keepFocus = (event: MouseEvent): void => {
    if (!(event.target as Element).closest('input')) {
      event.preventDefault();
    }
  };

  // Focus that was inside the hosted menu goes back to the trigger.
  returnFocus(): void {
    const active = document.activeElement;
    if (active && this.menuElement?.contains(active)) {
      this.rootElement?.querySelector<HTMLElement>(TRIGGER_FOCUSABLE)?.focus();
    }
  }

  toggle = (): void => {
    if (this.args.disabled) {
      return;
    }
    if (this.isOpen) {
      this.close();
      return;
    }
    this.isOpen = true;
    this.highlightedIndex = -1;
    this.changed();
    this.focusSearch();
    this.loadOnOpen();
    this.args.onOpen?.();
  };

  loadOnOpen(): void {
    if (this.args.remote && this.args.searchOnOpen) {
      void this.runRemoteSearch();
    }
  }

  focusSearch(): void {
    this.runTask(() => {
      this.menuElement?.querySelector<HTMLElement>('.wu-dropdown-search input')?.focus();
    }, 0);
  }

  close = (): void => {
    this.returnFocus();
    this.isOpen = false;
    this.searchText = '';
    this.highlightedIndex = -1;
    if (this.args.remote) {
      this.remoteOptions = [];
      this.searchSeq += 1;
      this.isSearching = false;
    }
    this.changed();
  };

  select(option: DropdownOption): void {
    if (option.disabled) {
      return;
    }
    if (option.value === CREATE_VALUE) {
      void this.runCreate();
      return;
    }
    if ((option.item as { isCurrentPick?: boolean } | undefined)?.isCurrentPick) {
      this.close();
      return;
    }
    this.internalValue = option.value;
    this.args.onSelect?.(option.value, option);
    this.close();
  }

  async runCreate(): Promise<void> {
    const term = this.searchText.trim();
    if (!term || this.isCreating) {
      return;
    }
    this.isCreating = true;
    this.changed();
    try {
      const created = await this.args.onCreate?.(term);
      if (this.destroyed) {
        return;
      }
      if (!created) {
        this.close();
        return;
      }
      const value = created.value ?? created.id;
      this.browseCache = null;
      this.internalValue = value;
      this.args.onSelect?.(value, created);
      this.close();
    } finally {
      if (!this.destroyed) {
        this.isCreating = false;
        this.changed();
      }
    }
  }

  // Input reports (value, event), not a raw DOM event.
  updateSearch = (value: string): void => {
    this.searchText = value;
    this.highlightedIndex = -1;
    this.changed();
    if (this.args.remote) {
      this.scheduleRemoteSearch();
    }
  };

  onFilterInput = (value: string): void => {
    if (!this.isOpen) {
      this.isOpen = true;
      this.changed();
    }
    if (this.args.selectedLabel && !value.trim()) {
      this.args.onClear?.();
    }
    this.updateSearch(value);
  };

  onFilterFocus = (): void => {
    if (this.args.disabled || this.isOpen) {
      return;
    }
    this.isOpen = true;
    this.changed();
    this.loadOnOpen();
  };

  onFilterClear = (): void => {
    this.internalValue = undefined;
    this.args.onClear?.();
    this.updateSearch('');
  };

  scheduleRemoteSearch(): void {
    if (this.searchTimer) {
      this.cancelTask(this.searchTimer);
    }
    this.searchTimer = this.runTask(() => void this.runRemoteSearch(), this.args.searchDebounce ?? 250);
  }

  async runRemoteSearch(): Promise<void> {
    const term = this.searchText.trim();
    const seq = ++this.searchSeq;
    const browsing = Boolean(this.args.searchOnOpen) && term === '';
    if (browsing && this.browseCache) {
      this.remoteOptions = this.browseCache;
      this.isSearching = false;
      this.changed();
      return;
    }
    if (term.length < this.minChars && !browsing) {
      this.remoteOptions = [];
      this.isSearching = false;
      this.changed();
      return;
    }
    this.isSearching = true;
    this.changed();
    try {
      const results = await this.args.onSearch?.(term);
      if (this.destroyed || seq !== this.searchSeq) {
        return;
      }
      this.remoteOptions = results ?? [];
      if (browsing) {
        this.browseCache = this.remoteOptions;
      }
    } catch {
      if (!this.destroyed && seq === this.searchSeq) {
        this.remoteOptions = [];
      }
    } finally {
      if (!this.destroyed && seq === this.searchSeq) {
        this.isSearching = false;
        this.changed();
      }
    }
  }

  handleKeydown = (event: KeyboardEvent): void => {
    if (!this.isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) {
        event.preventDefault();
        this.toggle();
      }
      return;
    }

    if (this.menuElement?.hasAttribute('data-wu-menu-block')) {
      this.handleMenuBlockKeydown(event);
      return;
    }

    // A native button also fires click on Enter and Space, which would close then reopen the menu.
    if (['Enter', ' ', 'Spacebar'].includes(event.key)) {
      event.stopPropagation();
    }

    const count = this.filteredOptions.length;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveHighlight(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveHighlight(-1);
        break;
      case 'Enter':
        event.preventDefault();
        if (this.highlightedIndex >= 0 && this.highlightedIndex < count) {
          this.select(this.filteredOptions[this.highlightedIndex]!);
        }
        break;
      case 'Tab':
        this.close();
        break;
    }
  };

  // Wraps around and skips disabled rows; from no highlight, up lands on the last row.
  moveHighlight(step: number): void {
    const options = this.filteredOptions;
    const count = options.length;
    let index = this.highlightedIndex;
    if (index < 0) {
      index = step > 0 ? -1 : count;
    }
    for (let tries = 0; tries < count; tries += 1) {
      index = (index + step + count) % count;
      if (!options[index]!.disabled) {
        this.highlightedIndex = index;
        this.changed();
        this.scrollToHighlighted();
        return;
      }
    }
  }

  // A pick in a menu block closes it on bubbling, after the item's own click handlers have run.
  onMenuBlockClick = (event: MouseEvent): void => {
    if (this.menuElement?.hasAttribute('data-wu-menu-block') && (event.target as Element).closest('[role^="menuitem"]')) {
      this.close();
    }
  };

  // A menu block owns its items: arrows move focus between them, Enter and Space stay native.
  handleMenuBlockKeydown(event: KeyboardEvent): void {
    const items = [...this.menuElement!.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([disabled])')];
    const index = items.indexOf(document.activeElement as HTMLElement);
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        items[(index + 1) % items.length]?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        items[index <= 0 ? items.length - 1 : index - 1]?.focus();
        break;
      case 'Tab':
        this.close();
        break;
    }
  }

  // An action menu moves focus onto the item; a listbox keeps focus and only scrolls.
  scrollToHighlighted(): void {
    this.runTask(() => {
      const item = document.getElementById(this.optionId(this.highlightedIndex));
      if (!item) {
        return;
      }
      if (this.menuElement?.getAttribute('role') === 'menu') {
        item.focus();
      } else {
        item.scrollIntoView({ block: 'nearest' });
      }
    }, 0);
  }
}

/**
 * @component Dropdown
 * Picks one value from a list, or opens an action menu from a custom trigger.
 *
 * Three modes. By default a `button.wu-select` trigger opens a listbox; past `searchThreshold`
 * options a search input appears at the top of it. With `filterable` the trigger is a combobox
 * `Input` that filters as you type, and with `remote` the options come from `onSearch`. With a
 * `trigger` block the menu is a kit `wu-dropdown` with `role="menu"`, filled from `options` or
 * from a `menu` block.
 *
 * The root is a `div.wu-dropdown-wrap` (a React kit class from `styles/dropdown.scss`). The menu
 * mounts only while open, portaled into the nearest `wu-layer` (inside an open dialog, that
 * dialog's layer), so no ancestor clips it; it is anchored to the root and closes when the root
 * scrolls out of view. Escape closes the menu before a surrounding dialog sees it, and a click
 * outside closes it. Arrow keys move the highlight and skip disabled options; ArrowUp with nothing
 * highlighted lands on the last option. Enter picks, Tab closes. After a pick focus returns to the
 * trigger, or stays on the filter input, where a click opens the menu again. Without `value` the
 * component keeps the last pick itself.
 *
 * @renders wu-select, wu-dropdown, wu-autocomplete, wu-autocomplete-list, wu-autocomplete-empty
 * @arg options {array} [[]] - Strings, or objects with `value`, `label`, `group`, `icon`, `danger`, `disabled`, `separator`; ignored when `remote`. Grouped options are kept together; separators show only in a flat, unfiltered list
 * @arg value {any} - Controlled selected value; omit for uncontrolled mode
 * @arg selectedLabel {string} - Label for a value not present in the options (remote picks); with `searchOnOpen` that pick is pinned on top of the first page
 * @arg placeholder {string} [Select...] - Trigger label while nothing is selected; with `filterable` the input placeholder, which defaults to `Search...`
 * @arg ariaLabel {string} - `aria-label` of the trigger button or the filter input
 * @arg placement {up | end} - Menu position: below and start-aligned by default, end-aligned with end, above the trigger with up; other values render the default
 * @arg align {start | center | end} - `data-wu-align` on the root for trigger text alignment; any of the three also makes the menu at least as wide as the trigger
 * @arg optionsAlign {start | center | end} - `data-wu-options-align` on the menu: text alignment inside it, independent of the trigger
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg` on the `wu-select` trigger, or forwarded to the filter input; xs renders sm and xl renders lg
 * @arg disabled {boolean} [false] - Disables the trigger or the filter input; the menu does not open
 * @arg status {error | warning | success} - Written on the trigger or the filter input; error sets `aria-invalid`, the only state the kit styles. Wins over `invalid` and `valid`
 * @arg invalid {boolean} [false] - Alias for `status="error"`
 * @arg valid {boolean} [false] - Alias for `status="success"`
 * @arg searchable {boolean} [true] - Set false to suppress the in-menu search
 * @arg searchThreshold {number} [8] - Option count above which the in-menu search renders
 * @arg searchPlaceholder {string} [Search...] - Placeholder of the in-menu search
 * @arg filter {function} - `(options, term)` returning the matching options; replaces the built-in label and group match for local options
 * @arg filterable {boolean} [false] - Replaces the trigger button with a combobox input that filters the options; no in-menu search
 * @arg remote {boolean} [false] - Options come from `onSearch` instead of `options`; use with `filterable`
 * @arg minChars {number} [1] - Characters required before a remote search or a create row; the create row always needs a typed term
 * @arg searchDebounce {number} [250] - Milliseconds between the last keystroke and `onSearch`
 * @arg searchOnOpen {boolean} [false] - With `remote`: calls `onSearch` with an empty term when the menu opens, once per instance, so a first page shows before typing
 * @arg allowCreate {boolean} [false] - Offers an `Add` row for a typed term that matches no option label
 * @arg promptText {string} [Type to search] - Empty-menu text before a remote search
 * @arg emptyText {string} [No results found] - Empty-menu text when nothing matches
 * @callback onSelect (value, option) - An option was picked: `option` is the normalized option, its `item` the original entry. After a create, the resolved object
 * @callback onSearch (term) => Promise<array> - Remote search; resolve an array of options. Stale results and rejections are discarded
 * @callback onCreate (term) => Promise<option> - Create row chosen; resolve an object with `value` (or `id`) and `label` to select it, or null to close without selecting
 * @callback onClear () - Filter input cleared, or a remote pick erased by emptying the input
 * @callback onOpen () - The menu opened from the trigger; not called when focus opens a filterable input
 * @block trigger - Custom trigger: a function receiving `(toggle, isOpen)`, or a node. Switches the menu to a kit `wu-dropdown` with `role="menu"`
 * @block menu - With a `trigger` block: your own items in place of `options`, a function receiving `close`, or a node. Give each item `role="menuitem"` (or `menuitemradio`) and `wu-dropdown-item`; arrows move focus between them and a click on one closes the menu after its own handlers
 * @attribute ...rest - Lands on the `wu-dropdown-wrap` root; `className` is appended to its classes
 * @state aria-expanded - On the trigger or the filter input while the menu is open
 * @state aria-invalid - `true` on the trigger button while the status is error
 * @state data-wu-status - The resolved status on the trigger button
 * @state data-placeholder - `true` on `wu-dropdown-value` while nothing is selected
 * @state aria-selected - `true` on the highlighted listbox option
 * @state aria-checked - `true` on the selected listbox option, which also shows `wu-dropdown-check`
 * @state data-wu-menu-block - `true` on the menu while a `menu` block renders it
 * @example tsx
 *   <Dropdown options={areaOptions} value={area} placeholder="Select an area" onSelect={setArea} />
 * @example tsx
 *   <Dropdown
 *     options={rowActions}
 *     onSelect={runAction}
 *     searchable={false}
 *     trigger={(toggle, isOpen) => (
 *       <Button icon="dots-three" shape="square" onClick={toggle} aria-label="Row actions" aria-expanded={isOpen ? 'true' : 'false'} />
 *     )}
 *   />
 * @example tsx
 *   <Dropdown
 *     filterable
 *     remote
 *     minChars={2}
 *     value={remoteValue}
 *     selectedLabel={remoteLabel}
 *     placeholder="Search areas"
 *     onSearch={searchAreas}
 *     onSelect={selectRemote}
 *     onClear={clearRemote}
 *   />
 * @example tsx
 *   <Dropdown filterable allowCreate options={types} onCreate={createType} onSelect={selectType} />
 * @since 1.0.0
 */
export const Dropdown = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, DropdownProps>(function Dropdown(props, callerRef) {
  const {
    options,
    value,
    selectedLabel,
    placeholder,
    ariaLabel,
    placement,
    align,
    optionsAlign,
    size,
    disabled,
    status,
    invalid,
    valid,
    searchable,
    searchThreshold,
    searchPlaceholder,
    filter,
    filterable,
    remote,
    minChars,
    searchDebounce,
    searchOnOpen,
    allowCreate,
    promptText,
    emptyText,
    onSelect,
    onSearch,
    onCreate,
    onClear,
    onOpen,
    trigger,
    menu,
    className,
    ...rest
  } = props;
  const layer = useLayer();
  const menuId = `wu-menu-${useId()}`;
  const [model] = useState(() => new DropdownModel(menuId));
  useSyncExternalStore(model.subscribe, model.getSnapshot, model.getSnapshot);
  const setRoot = useCallback(
    (element: HTMLDivElement | null) => {
      model.registerRoot(element);
      assignRef(callerRef, element);
    },
    [model, callerRef],
  );
  // Handlers, listeners and timers read the latest props, as Ember reads this.args.
  model.args = props;

  useEffect(() => {
    model.destroyed = false;
    const clickOutsideHandler = (event: Event) => {
      const target = event.target as Node;
      if (model.isOpen && model.rootElement && !model.rootElement.contains(target) && !model.menuElement?.contains(target)) {
        model.close();
      }
    };
    // Escape closes only the menu wherever focus is, before a dialog's cancel can see it.
    const escapeHandler = (event: globalThis.KeyboardEvent) => {
      if (model.isOpen && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        model.rootElement?.querySelector<HTMLElement>(TRIGGER_FOCUSABLE)?.focus();
        model.close();
      }
    };
    document.addEventListener('click', clickOutsideHandler, true);
    document.addEventListener('keydown', escapeHandler, true);
    return () => {
      document.removeEventListener('click', clickOutsideHandler, true);
      document.removeEventListener('keydown', escapeHandler, true);
      model.destroy();
    };
  }, [model]);

  // A portaled menu's events bubble through React to the root; the DOM never sends them there.
  const onRootKeydown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.target as Node)) model.handleKeydown(event);
  };

  let triggerNode: ReactNode;
  if (model.hasTriggerBlock) {
    triggerNode = typeof trigger === 'function' ? trigger(model.toggle, model.isOpen) : trigger;
  } else if (filterable) {
    triggerNode = (
      <Input
        value={model.inputValue}
        size={size}
        disabled={disabled}
        placeholder={model.filterPlaceholder}
        clearable
        onInput={model.onFilterInput}
        onClear={model.onFilterClear}
        status={model.status ?? undefined}
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={model.isOpen ? 'true' : 'false'}
        aria-controls={model.listboxId}
        aria-autocomplete="list"
        aria-activedescendant={model.activeDescendant}
        data-test-wu-dropdown-filter=""
        onFocus={model.onFilterFocus}
        onClick={model.onFilterFocus}
      />
    );
  } else {
    // With in-menu search the search input is the one combobox; the trigger stays a button.
    const showSearch = model.showSearch;
    triggerNode = (
      <button
        type="button"
        role={showSearch ? undefined : 'combobox'}
        className={model.triggerClasses}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        aria-expanded={model.isOpen ? 'true' : 'false'}
        aria-controls={showSearch ? undefined : model.listboxId}
        aria-activedescendant={showSearch ? undefined : model.activeDescendant}
        aria-invalid={model.status === 'error' ? 'true' : undefined}
        data-wu-status={model.status ?? undefined}
        title={model.triggerTitle}
        data-test-wu-dropdown-trigger=""
        onClick={model.toggle}
      >
        <span className="wu-dropdown-value" data-placeholder={model.selectedLabel ? undefined : 'true'} data-test-wu-dropdown-value="">
          {model.triggerLabel}
        </span>
      </button>
    );
  }

  return (
    <div
      ref={setRoot}
      data-wu-align={model.align}
      data-test-wu-dropdown=""
      onKeyDown={onRootKeydown}
      {...rest}
      className={classNames('wu-dropdown-wrap', className)}
    >
      {triggerNode}

      {/* Hosted on the nearest .wu-layer so no ancestor can clip it; mounted only while open. */}
      {model.isOpen && model.rootElement ? createPortal(<DropdownMenu model={model} />, layer.elementFor(model.rootElement)) : null}
    </div>
  );
}), { displayName: 'Dropdown' });

function DropdownMenu({ model }: { model: DropdownModel }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current!;
    model.registerMenu(element);
    return () => model.forgetMenu();
  }, [model]);

  useAnchor(ref, model.rootElement, {
    placement: model.anchorPlacement,
    align: model.anchorAlign,
    matchWidth: model.matchWidth,
    onDismiss: model.close,
  });

  const select = (option: DropdownOption) => () => model.select(option);

  if (model.hasTriggerBlock) {
    const { menu } = model.args;
    let content: ReactNode;
    if (model.hasMenuBlock) {
      content = typeof menu === 'function' ? menu(model.close) : menu;
    } else if (model.hasResults) {
      content = model.sections.map((grp, groupIndex) => (
        <SectionRows key={groupIndex} group={grp.group}>
          {grp.rows.map((row, rowIndex) =>
            isRow(row) ? (
              <button
                key={rowIndex}
                type="button"
                id={row.id}
                className={classNames('wu-dropdown-item', row.option.danger && 'danger')}
                role="menuitem"
                tabIndex={-1}
                title={titleOf(row.option.label)}
                disabled={row.option.disabled}
                data-test-wu-dropdown-item=""
                onClick={select(row.option)}
              >
                <RowContent option={row.option} />
              </button>
            ) : (
              <hr key={rowIndex} className="wu-dropdown-separator" />
            ),
          )}
        </SectionRows>
      ));
    } else {
      content = (
        <p className="wu-dropdown-empty" role="status">
          {model.emptyText}
        </p>
      );
    }
    return (
      <div
        ref={ref}
        className="wu-dropdown"
        id={model.menuId}
        role="menu"
        {...POPOVER_MANUAL}
        data-wu-options-align={model.optionsAlign}
        data-wu-menu-block={model.hasMenuBlock ? 'true' : undefined}
        data-test-wu-dropdown-menu=""
        onKeyDown={model.handleKeydown}
        onClick={model.onMenuBlockClick}
      >
        {content}
      </div>
    );
  }

  const emptyOnly = model.emptyOnly;
  const { searchPlaceholder } = model.args;
  let content: ReactNode;
  if (model.hasResults) {
    content = (
      <div id={model.menuId} role="listbox">
        {model.sections.map((grp, groupIndex) => (
          <SectionRows key={groupIndex} group={grp.group}>
            {grp.rows.map((row, rowIndex) =>
              isRow(row) ? (
                <div
                  key={rowIndex}
                  id={row.id}
                  className={classNames('wu-autocomplete-option', row.option.isCreate && 'create')}
                  role="option"
                  aria-selected={row.highlighted ? 'true' : 'false'}
                  aria-checked={row.selected ? 'true' : undefined}
                  aria-disabled={row.option.disabled ? 'true' : undefined}
                  title={titleOf(row.option.label)}
                  data-test-wu-dropdown-item=""
                  data-test-wu-dropdown-create={row.option.isCreate ? '' : undefined}
                  onClick={select(row.option)}
                >
                  <RowContent option={row.option} />
                  {row.selected && <span className="wu-dropdown-check" aria-hidden="true" />}
                </div>
              ) : (
                <hr key={rowIndex} className="wu-dropdown-separator" />
              ),
            )}
          </SectionRows>
        ))}
      </div>
    );
  } else if (emptyOnly) {
    content = model.emptyText;
  } else {
    content = (
      <p className="wu-dropdown-empty" role="status">
        {model.emptyText}
      </p>
    );
  }

  return (
    // Kit autocomplete motion keys on the list being a child of .wu-autocomplete.
    <div className="wu-autocomplete">
      <div
        ref={ref}
        className={emptyOnly ? 'wu-autocomplete-empty' : 'wu-autocomplete-list'}
        role={emptyOnly ? 'status' : undefined}
        data-wu-options-align={model.optionsAlign}
        data-test-wu-dropdown-menu=""
        onKeyDown={model.handleKeydown}
        onMouseDown={model.keepFocus}
      >
        {model.showSearch && (
          // No keydown here: it bubbles to the menu handler; binding both double-steps the highlight.
          <div className="wu-dropdown-search">
            <Input
              value={model.searchText}
              size="sm"
              placeholder={searchPlaceholder ? searchPlaceholder : 'Search...'}
              onInput={model.updateSearch}
              role="combobox"
              aria-expanded="true"
              aria-controls={model.listboxId}
              aria-autocomplete="list"
              aria-activedescendant={model.activeDescendant}
              data-test-wu-dropdown-search=""
            />
          </div>
        )}
        {content}
      </div>
    </div>
  );
}

// Ember renders a group heading before its rows; a fragment keeps them siblings.
function SectionRows({ group, children }: { group: string | null; children: ReactNode }) {
  return (
    <>
      {group && (
        <div className="wu-dropdown-group" role="presentation">
          {group}
        </div>
      )}
      {children}
    </>
  );
}

function RowContent({ option }: { option: DropdownOption }) {
  return (
    <>
      {option.icon ? (
        <span className="wu-dropdown-icon" aria-hidden="true">
          {option.icon}
        </span>
      ) : null}
      <span className="wu-dropdown-label">{option.label}</span>
    </>
  );
}

// Ember binds title={{label}}: no attribute for a missing label, else its text.
function titleOf(label: ReactNode): string | undefined {
  return label === null || label === undefined ? undefined : String(label);
}
