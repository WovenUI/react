import { act, fireEvent } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Autocomplete, type AutocompleteRecord } from '../src/components/autocomplete';
import type { DropdownOption } from '../src/components/dropdown';
import { renderWithServices } from './helpers';

const ROOT = '[data-test-wu-autocomplete]';
const FILTER = '[data-test-wu-dropdown-filter]';
const ITEM = '[data-test-wu-dropdown-item]';

const ITEMS = [
  { id: '1', name: 'Al Hafiz Shopping Mall' },
  { id: '2', name: 'Bay Tower' },
];
const startsWith = (options: DropdownOption[], term: string) => options.filter((o) => String(o.label).toLowerCase().startsWith(term));

const menu = () => document.querySelector<HTMLElement>('[data-test-wu-dropdown-menu]');
const el = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const items = () => [...menu()!.querySelectorAll<HTMLElement>(ITEM)];
const labels = () => items().map((item) => item.textContent!.trim());
const key = (target: Element, k: string) => fireEvent.keyDown(target, { key: k });
// Timers of zero (focus, debounce) and the promises they start.
const flush = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
const fillIn = async (selector: string, value: string) => {
  fireEvent.input(el(selector), { target: { value } });
  await flush();
  await flush();
};
const focus = async (selector: string) => {
  act(() => el(selector).focus());
  await flush();
  await flush();
};

// jsdom has no Popover API, no ResizeObserver and no scrollIntoView (copied from dropdown.test.tsx).
let popoverSheet: HTMLStyleElement;

beforeEach(() => {
  popoverSheet = document.createElement('style');
  popoverSheet.textContent = '[popover] { display: block !important; }';
  document.head.append(popoverSheet);
  HTMLElement.prototype.showPopover = function showPopover() {};
  Element.prototype.scrollIntoView = function scrollIntoView() {};
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  popoverSheet.remove();
  delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
  delete (Element.prototype as Partial<Element>).scrollIntoView;
  vi.unstubAllGlobals();
});

describe('Autocomplete', () => {
  test('renders a filterable Dropdown with the test hook and rest props on the wrapper', () => {
    renderWithServices(<Autocomplete options={ITEMS} className="extra" data-test-own="" />);

    const root = el(ROOT);
    expect(root.matches('[data-test-wu-dropdown]')).toBe(true);
    expect(root.className).toBe('wu-dropdown-wrap extra');
    expect(root.hasAttribute('data-test-own')).toBe(true);
    expect(root.getAttribute('data-wu-align'), 'align start').toBe('start');
    expect(el(FILTER).getAttribute('role')).toBe('combobox');
    expect(el(FILTER).getAttribute('aria-expanded')).toBe('false');
  });

  test('a ref reaches the dropdown wrapper', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithServices(<Autocomplete options={ITEMS} ref={ref} />);

    expect(ref.current).toBe(el(ROOT));
  });

  test('options lists every item before anything is typed', async () => {
    renderWithServices(<Autocomplete options={ITEMS} />);

    await focus(FILTER);

    expect(labels()).toEqual(['Al Hafiz Shopping Mall', 'Bay Tower']);
    expect(el(FILTER).getAttribute('aria-expanded')).toBe('true');
    expect(menu()!.querySelector('.wu-autocomplete-option')).not.toBeNull();
  });

  test('the built-in match filters local options by label', async () => {
    renderWithServices(<Autocomplete options={ITEMS} />);

    await fillIn(FILTER, 'tower');

    expect(labels()).toEqual(['Bay Tower']);
  });

  test('filter replaces the built-in match for local options', async () => {
    renderWithServices(<Autocomplete options={ITEMS} filter={startsWith} />);

    await fillIn(FILTER, 'bay');

    expect(labels()).toEqual(['Bay Tower']);
  });

  test('an option the filter makes up is handed to onSelect as it is', async () => {
    const custom: DropdownOption = { value: 'custom', label: 'Custom', group: null, icon: null, danger: false, disabled: false, separator: false };
    const onSelect = vi.fn();
    renderWithServices(<Autocomplete options={ITEMS} filter={() => [custom]} onSelect={onSelect} />);

    await fillIn(FILTER, 'any');
    fireEvent.click(items()[0]!);

    expect(onSelect).toHaveBeenCalledWith(custom);
  });

  test('a local list still offers create and hands back the created item', async () => {
    const onCreate = vi.fn(async (term: string) => ({ id: '3', name: term }));
    const onSelect = vi.fn();
    renderWithServices(<Autocomplete options={ITEMS} onCreate={onCreate} onSelect={onSelect} />);

    await fillIn(FILTER, 'Marina Heights');
    const createRow = items().find((item) => item.textContent!.includes('Marina Heights'))!;
    fireEvent.click(createRow);
    await flush();

    expect(onCreate).toHaveBeenCalledWith('Marina Heights');
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith({ id: '3', name: 'Marina Heights' });
  });

  test('onCreate resolving null closes without selecting', async () => {
    const onSelect = vi.fn();
    renderWithServices(<Autocomplete options={ITEMS} onCreate={async () => null} onSelect={onSelect} />);

    await fillIn(FILTER, 'Marina Heights');
    fireEvent.click(el('[data-test-wu-dropdown-create]'));
    await flush();

    expect(onSelect).not.toHaveBeenCalled();
    expect(menu()).toBeNull();
  });

  test('without onCreate there is no create row', async () => {
    renderWithServices(<Autocomplete options={ITEMS} />);

    await fillIn(FILTER, 'Marina Heights');

    expect(document.querySelector('[data-test-wu-dropdown-create]')).toBeNull();
  });

  test('labelKey picks the record property shown as the label', async () => {
    const units = [
      { id: 'u1', code: 'A-101', name: 'ignored' },
      { id: 'u2', code: 'B-202', name: 'ignored' },
    ];
    renderWithServices(<Autocomplete options={units} labelKey="code" />);

    await focus(FILTER);

    expect(labels()).toEqual(['A-101', 'B-202']);
  });

  test('picking a local option hands back the record', async () => {
    const onSelect = vi.fn();
    renderWithServices(<Autocomplete options={ITEMS} onSelect={onSelect} />);

    await focus(FILTER);
    fireEvent.click(items()[1]!);

    expect(onSelect).toHaveBeenCalledWith(ITEMS[1]);
  });

  test('keyboard: arrows move the highlight and Enter picks the record', async () => {
    const onSelect = vi.fn();
    renderWithServices(<Autocomplete options={ITEMS} onSelect={onSelect} />);

    await focus(FILTER);
    key(el(FILTER), 'ArrowDown');
    key(el(FILTER), 'ArrowDown');
    expect(el(FILTER).getAttribute('aria-activedescendant')).toBe(items()[1]!.id);
    key(el(FILTER), 'Enter');

    expect(onSelect).toHaveBeenCalledWith(ITEMS[1]);
    expect(menu()).toBeNull();
  });

  test('keyboard: Escape closes the list', async () => {
    renderWithServices(<Autocomplete options={ITEMS} />);

    await focus(FILTER);
    expect(menu()).not.toBeNull();
    key(el(FILTER), 'Escape');

    expect(menu()).toBeNull();
  });

  test('value marks the selected record and selectedName fills the input', async () => {
    renderWithServices(<Autocomplete options={ITEMS} value="2" selectedName="Bay Tower" />);

    expect(el<HTMLInputElement>(FILTER).value).toBe('Bay Tower');
    await focus(FILTER);
    const checked = menu()!.querySelector('[aria-checked="true"]')!;
    expect(checked.textContent!.trim()).toBe('Bay Tower');
  });

  test('selectedName labels a remote pick that is not in any list', () => {
    renderWithServices(<Autocomplete value="9" selectedName="Marina Heights" onSearch={async () => []} />);

    expect(el<HTMLInputElement>(FILTER).value).toBe('Marina Heights');
  });

  test('placeholder reaches the input', () => {
    renderWithServices(<Autocomplete options={ITEMS} placeholder="Search buildings" />);

    expect(el(FILTER).getAttribute('placeholder')).toBe('Search buildings');
  });

  test('onSearch resolves records that are listed and selected as records', async () => {
    const terms: string[] = [];
    const onSearch = async (term: string) => {
      terms.push(term);
      return ITEMS;
    };
    const onSelect = vi.fn();
    renderWithServices(<Autocomplete searchDebounce={0} onSearch={onSearch} onSelect={onSelect} />);

    await fillIn(FILTER, 'ba');
    expect(terms).toEqual(['ba']);
    expect(labels()).toEqual(['Al Hafiz Shopping Mall', 'Bay Tower']);

    fireEvent.click(items()[1]!);
    expect(onSelect).toHaveBeenCalledWith({ id: '2', name: 'Bay Tower' });
  });

  test('onSearch resolving nothing lists no records', async () => {
    renderWithServices(<Autocomplete searchDebounce={0} emptyText="Nobody" onSearch={async () => null} />);

    await fillIn(FILTER, 'ba');

    expect(menu()!.textContent).toBe('Nobody');
  });

  test('remote mode without onSearch lists nothing', async () => {
    renderWithServices(<Autocomplete searchDebounce={0} />);

    await fillIn(FILTER, 'ba');

    expect(menu()!.textContent).toBe('No results found');
  });

  test('a remote create hands back the created record', async () => {
    const onSelect = vi.fn();
    renderWithServices(
      <Autocomplete searchDebounce={0} onSearch={async () => []} onCreate={async (term) => ({ id: '7', name: term })} onSelect={onSelect} />,
    );

    await fillIn(FILTER, 'Dune');
    fireEvent.click(el('[data-test-wu-dropdown-create]'));
    await flush();

    expect(onSelect).toHaveBeenCalledWith({ id: '7', name: 'Dune' });
  });

  test('minChars holds the remote search until enough characters are typed; 0 renders 2', async () => {
    let terms: string[] = [];
    const onSearch = async (term: string) => {
      terms.push(term);
      return [];
    };
    const { unmount } = renderWithServices(<Autocomplete minChars={3} searchDebounce={0} onSearch={onSearch} />);

    await fillIn(FILTER, 'ba');
    expect(terms, 'two characters are not enough').toEqual([]);
    await fillIn(FILTER, 'bay');
    expect(terms).toEqual(['bay']);
    unmount();

    terms = [];
    renderWithServices(<Autocomplete minChars={0} searchDebounce={0} onSearch={onSearch} />);
    await fillIn(FILTER, 'b');
    expect(terms, '0 falls back to 2').toEqual([]);
    await fillIn(FILTER, 'ba');
    expect(terms).toEqual(['ba']);
  });

  test('the default minChars is 2', async () => {
    const terms: string[] = [];
    renderWithServices(
      <Autocomplete
        searchDebounce={0}
        onSearch={async (term) => {
          terms.push(term);
          return [];
        }}
      />,
    );

    await fillIn(FILTER, 'b');
    expect(terms).toEqual([]);
    await fillIn(FILTER, 'ba');
    expect(terms).toEqual(['ba']);
  });

  test('searchDebounce delays the remote search', async () => {
    vi.useFakeTimers();
    try {
      const terms: string[] = [];
      renderWithServices(
        <Autocomplete
          searchDebounce={200}
          onSearch={async (term) => {
            terms.push(term);
            return [];
          }}
        />,
      );

      fireEvent.input(el(FILTER), { target: { value: 'bay' } });
      await act(async () => vi.advanceTimersByTime(199));
      expect(terms, 'not before the debounce').toEqual([]);
      await act(async () => vi.advanceTimersByTime(1));
      expect(terms).toEqual(['bay']);
    } finally {
      vi.useRealTimers();
    }
  });

  test('searchOnOpen searches with an empty term when the list opens', async () => {
    const terms: string[] = [];
    const onSearch = async (term: string) => {
      terms.push(term);
      return ITEMS;
    };
    renderWithServices(<Autocomplete searchOnOpen onSearch={onSearch} />);

    await focus(FILTER);

    expect(terms).toEqual(['']);
    expect(labels()).toEqual(['Al Hafiz Shopping Mall', 'Bay Tower']);
  });

  test('promptText shows before a remote search and emptyText after an empty one', async () => {
    renderWithServices(<Autocomplete searchDebounce={0} promptText="Start typing a tenant" emptyText="No tenant matches" onSearch={async () => []} />);

    await focus(FILTER);
    expect(menu()!.textContent).toBe('Start typing a tenant');

    await fillIn(FILTER, 'zzz');
    expect(menu()!.textContent).toBe('No tenant matches');
  });

  test('size reaches the input wrapper', () => {
    renderWithServices(
      <>
        <Autocomplete options={ITEMS} size="xl" className="large" />
        <Autocomplete options={ITEMS} size="xs" className="small" />
      </>,
    );

    expect(el('.large .wu-input-affix').classList.contains('lg')).toBe(true);
    expect(el('.small .wu-input-affix').classList.contains('sm')).toBe(true);
  });

  test('every size word maps to the kit modifier; md and unknown words render the default', () => {
    const cases: Array<[string, string]> = [
      ['xs', 'wu-input-affix sm'],
      ['sm', 'wu-input-affix sm'],
      ['md', 'wu-input-affix'],
      ['lg', 'wu-input-affix lg'],
      ['xl', 'wu-input-affix lg'],
      ['huge', 'wu-input-affix'],
    ];
    for (const [size, expected] of cases) {
      const { unmount } = renderWithServices(<Autocomplete options={ITEMS} size={size} />);
      expect(el('.wu-input-affix').className, size).toBe(expected);
      unmount();
    }
  });

  test('disabled disables the input', () => {
    renderWithServices(<Autocomplete options={ITEMS} disabled />);

    expect(el<HTMLInputElement>(FILTER).disabled).toBe(true);
  });

  test('status, invalid and valid reach the input', () => {
    renderWithServices(
      <>
        <Autocomplete options={ITEMS} status="warning" className="warn" />
        <Autocomplete options={ITEMS} invalid className="bad" />
        <Autocomplete options={ITEMS} valid className="good" />
        <Autocomplete options={ITEMS} status="error" className="err" />
        <Autocomplete options={ITEMS} status="success" className="ok" />
        <Autocomplete options={ITEMS} status="nope" className="unknown" />
      </>,
    );

    expect(el(`.warn ${FILTER}`).getAttribute('data-wu-status')).toBe('warning');
    expect(el(`.warn ${FILTER}`).hasAttribute('aria-invalid')).toBe(false);
    expect(el(`.bad ${FILTER}`).getAttribute('data-wu-status')).toBe('error');
    expect(el(`.bad ${FILTER}`).getAttribute('aria-invalid')).toBe('true');
    expect(el(`.good ${FILTER}`).getAttribute('data-wu-status')).toBe('success');
    expect(el(`.err ${FILTER}`).getAttribute('aria-invalid')).toBe('true');
    expect(el(`.ok ${FILTER}`).getAttribute('data-wu-status')).toBe('success');
    expect(el(`.unknown ${FILTER}`).hasAttribute('data-wu-status'), 'an unknown status renders none').toBe(false);
    expect(el(`.unknown ${FILTER}`).hasAttribute('aria-invalid')).toBe(false);
  });

  test('onClear fires when the input is emptied', () => {
    const onClear = vi.fn();
    renderWithServices(<Autocomplete options={ITEMS} value="2" selectedName="Bay Tower" onClear={onClear} />);

    fireEvent.input(el(FILTER), { target: { value: '' } });

    expect(onClear).toHaveBeenCalledTimes(1);
  });

  test('the clear button reports onClear', () => {
    const onClear = vi.fn();
    renderWithServices(<Autocomplete options={ITEMS} value="2" onClear={onClear} />);

    fireEvent.click(el('[data-test-wu-input-clear]'));

    expect(onClear).toHaveBeenCalledTimes(1);
  });

  // Ember finding (Tasklist): with selectedName set, the Input clear button calls onInput('')
  // (Dropdown reports onClear for an emptied remote pick) and then onClear (Dropdown reports it
  // again). Ported as is; this pins the current count so a fix shows up here.
  test('the clear button with selectedName reports onClear twice, as in Ember', () => {
    const onClear = vi.fn();
    renderWithServices(<Autocomplete options={ITEMS} value="2" selectedName="Bay Tower" onClear={onClear} />);

    fireEvent.click(el('[data-test-wu-input-clear]'));

    expect(onClear).toHaveBeenCalledTimes(2);
  });

  test('records keep their own type in callbacks', async () => {
    const onSelect = vi.fn<(record: unknown) => void>();
    const records: AutocompleteRecord[] = [{ id: 5, name: 'Five', extra: true }];
    renderWithServices(<Autocomplete options={records} onSelect={onSelect} />);

    await focus(FILTER);
    fireEvent.click(items()[0]!);

    expect(onSelect.mock.calls[0]![0]).toBe(records[0]);
  });
});
