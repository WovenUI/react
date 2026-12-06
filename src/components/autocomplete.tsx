'use client';

import { forwardRef, useMemo, type ComponentProps } from 'react';
import { Dropdown, type DropdownOption, type DropdownOptionObject } from './dropdown';

export type AutocompleteRecord = Record<string, unknown>;

const toOption = (item: AutocompleteRecord, labelKey: string): DropdownOptionObject => ({ value: item.id, label: item[labelKey] as string, item });

type RecordList = AutocompleteRecord[] | null | undefined;

export interface AutocompleteProps extends Omit<ComponentProps<'div'>, 'onSelect'> {
  options?: AutocompleteRecord[];
  labelKey?: string;
  filter?: (options: DropdownOption[], term: string) => DropdownOption[];
  value?: unknown;
  selectedName?: string;
  placeholder?: string;
  minChars?: number;
  searchDebounce?: number;
  searchOnOpen?: boolean;
  promptText?: string;
  emptyText?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {});
  disabled?: boolean;
  status?: 'error' | 'warning' | 'success' | (string & {});
  invalid?: boolean;
  valid?: boolean;
  onSearch?: (term: string) => Promise<RecordList> | RecordList;
  onCreate?: (term: string) => Promise<AutocompleteRecord | null | undefined> | AutocompleteRecord | null | undefined;
  onSelect?: (record: unknown) => void;
  onClear?: () => void;
}

/**
 * @component Autocomplete
 * Picks one record from a list filtered as the user types, local or searched remotely, with an optional create row.
 *
 * A thin wrapper over `Dropdown` in filterable mode: the input is a combobox and the list renders
 * in the kit autocomplete markup. Passing `options` keeps the records in memory and filters them
 * locally; omitting it switches to remote mode, where `onSearch` supplies them. Records map to
 * options by `id` for the value and `labelKey` for the label, and the callbacks receive the
 * record, not the option. Passing `onCreate` enables the create row. A client component: it
 * renders the client `Dropdown`.
 *
 * @renders wu-autocomplete, wu-autocomplete-option, wu-input
 * @arg options {array} - Preloaded records, filtered locally; omit for remote mode
 * @arg labelKey {string} [name] - Record property used as the label; `id` is the value
 * @arg filter {(options, term) => array} - Custom local match, forwarded to `Dropdown`
 * @arg value {any} - Selected record id
 * @arg selectedName {string} - Label of the selected record, shown in the input; forwarded as `selectedLabel`
 * @arg placeholder {string} - Input placeholder
 * @arg minChars {number} [2] - Characters required before a remote search or a create row; 0 also renders 2
 * @arg searchDebounce {number} [250] - Milliseconds between the last keystroke and `onSearch`
 * @arg searchOnOpen {boolean} [false] - Remote mode: searches with an empty term when the list opens
 * @arg promptText {string} [Type to search] - Empty list text before a remote search
 * @arg emptyText {string} [No results found] - Empty list text after a search
 * @arg size {xs | sm | md | lg | xl} [md] - Forwarded to the input: kit `sm` or `lg`; xs renders `sm`, xl renders `lg`
 * @arg disabled {boolean} [false] - Disables the input
 * @arg status {error | warning | success} - Validation status on the input; error sets `aria-invalid`
 * @arg invalid {boolean} [false] - Alias for `status="error"`
 * @arg valid {boolean} [false] - Alias for `status="success"`
 * @callback onSearch (term) => Promise<array> - Remote mode: resolve the matching records; the host owns transport
 * @callback onCreate (term) => Promise<record> - Enables the create row; resolve the new record to select it, or null to close without selecting
 * @callback onSelect (record) - The chosen or created record
 * @callback onClear () - Selection erased by the clear button or by emptying the input
 * @attribute ...rest - Lands on the dropdown wrapper around the input; `className` is appended to its classes
 * @state aria-expanded - On the combobox input, `true` while the list is open
 * @example tsx
 *   <Autocomplete
 *     options={buildings}
 *     value={buildingId}
 *     selectedName={buildingName}
 *     placeholder="Search buildings"
 *     onSelect={pickBuilding}
 *     onClear={clearBuilding}
 *   />
 * @example tsx
 *   <Autocomplete
 *     value={tenantId}
 *     selectedName={tenantName}
 *     placeholder="Search tenants"
 *     onSearch={searchTenants}
 *     onCreate={createTenant}
 *     onSelect={pickTenant}
 *     onClear={clearTenant}
 *   />
 * @since 1.0.0
 */
export const Autocomplete = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<HTMLDivElement, AutocompleteProps>(function Autocomplete({
  options,
  labelKey,
  filter,
  value,
  selectedName,
  placeholder,
  minChars,
  searchDebounce,
  searchOnOpen,
  promptText,
  emptyText,
  size,
  disabled,
  status,
  invalid,
  valid,
  onSearch,
  onCreate,
  onSelect,
  onClear,
  ...rest
}, callerRef) {
  const isLocal = Array.isArray(options);
  const key = labelKey ?? 'name';
  // Stable per records and key, so the Dropdown's memoized filter runs once per term.
  const mapped = useMemo(() => (Array.isArray(options) ? options.map((item) => toOption(item, key)) : undefined), [options, key]);

  const search = async (term: string) => {
    const items = (await onSearch?.(term)) ?? [];
    return items.map((item) => toOption(item, key));
  };

  const create = async (term: string) => {
    const item = await onCreate?.(term);
    return item ? toOption(item, key) : null;
  };

  const select = (_value: unknown, option: unknown) => {
    const picked = option as { item?: unknown };
    onSelect?.(picked.item ?? option);
  };

  return (
    <Dropdown
      filterable
      remote={!isLocal}
      options={mapped}
      filter={filter}
      align="start"
      size={size}
      disabled={disabled}
      placeholder={placeholder}
      promptText={promptText}
      emptyText={emptyText}
      searchDebounce={searchDebounce}
      minChars={minChars ? minChars : 2}
      searchOnOpen={searchOnOpen}
      allowCreate={Boolean(onCreate)}
      selectedLabel={selectedName}
      value={value}
      onSearch={search}
      onCreate={create}
      onSelect={select}
      onClear={onClear}
      status={status}
      invalid={invalid}
      valid={valid}
      data-test-wu-autocomplete=""
      {...rest}
      ref={callerRef}
    />
  );
}), { displayName: 'Autocomplete' });
