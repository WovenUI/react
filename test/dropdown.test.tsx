import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { createRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { ConfirmModal } from '../src/components/confirm-modal';
import { Dropdown, type DropdownEntry } from '../src/components/dropdown';
import { LayerHost } from '../src/components/layer-host';
import { deferred, renderWithServices } from './helpers';

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' },
];

const ROOT = '[data-test-wu-dropdown]';
const TRIGGER = '[data-test-wu-dropdown-trigger]';
const FILTER = '[data-test-wu-dropdown-filter]';
const ITEM = '[data-test-wu-dropdown-item]';

const menu = () => document.querySelector<HTMLElement>('[data-test-wu-dropdown-menu]');
const el = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const items = () => [...menu()!.querySelectorAll<HTMLElement>(ITEM)];
const labels = () => items().map((item) => item.textContent!.trim());
const highlighted = () => menu()!.querySelector('[aria-selected="true"]')?.textContent!.trim();
const key = (target: Element, k: string, init: KeyboardEventInit = {}) => fireEvent.keyDown(target, { key: k, ...init });
// Timers of zero (focus, scroll, debounce) and the promises they start.
const flush = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
const nextFrame = () => act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
const type = async (selector: string, value: string) => {
  fireEvent.input(el(selector), { target: { value } });
  await flush();
  await flush();
};
const focusFilter = async () => {
  act(() => el(FILTER).focus());
  await flush();
  await flush();
};

// jsdom lays nothing out: rectangles come from this table, by selector, first match wins.
type Box = { left: number; top: number; width: number; height: number };
let boxes: Array<[string, Box]> = [];
const VIEWPORT: Box = { left: 0, top: 0, width: 1024, height: 768 };
function toRect({ left, top, width, height }: Box): DOMRect {
  return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) } as DOMRect;
}

// jsdom has no Popover API, no ResizeObserver and no scrollIntoView; these record the calls.
let shown: HTMLElement[] = [];
let scrolled: Element[] = [];
let popoverSheet: HTMLStyleElement;
const originalRect = HTMLElement.prototype.getBoundingClientRect;

beforeEach(() => {
  boxes = [];
  shown = [];
  scrolled = [];
  // The jsdom UA sheet hides every [popover] that is not :popover-open, which also blocks focus.
  popoverSheet = document.createElement('style');
  popoverSheet.textContent = '[popover] { display: block !important; }';
  document.head.append(popoverSheet);
  HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect(this: HTMLElement) {
    const hit = boxes.find(([selector]) => this.matches(selector));
    return toRect(hit ? hit[1] : VIEWPORT);
  };
  HTMLElement.prototype.showPopover = function showPopover(this: HTMLElement) {
    shown.push(this);
  };
  Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
    scrolled.push(this);
  };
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
  HTMLElement.prototype.getBoundingClientRect = originalRect;
  delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
  delete (Element.prototype as Partial<Element>).scrollIntoView;
  vi.unstubAllGlobals();
});

describe('Dropdown', () => {
  test('the open menu is hosted outside a clipping ancestor and sits under the trigger', () => {
    boxes = [
      [ROOT, { left: 100, top: 100, width: 240, height: 40 }],
      ['[data-test-wu-dropdown-menu]', { left: 0, top: 0, width: 200, height: 120 }],
    ];
    renderWithServices(
      <>
        <div style={{ overflow: 'hidden', width: 240, height: 48 }} data-test-clip="">
          <Dropdown options={OPTIONS} placeholder="Pick" />
        </div>
        <LayerHost />
      </>,
    );

    expect(menu(), 'menu is not mounted while closed').toBeNull();

    fireEvent.click(el(TRIGGER));
    const open = menu()!;
    expect(open.closest('[data-test-clip]'), 'menu is not a descendant of the clipping box').toBeNull();
    expect(open.closest('.wu-layer'), 'menu is hosted on .wu-layer').toBe(el('[data-test-wu-layer]'));
    expect(open.style.position).toBe('fixed');
    expect(open.dataset.placement).toBe('bottom');
    expect(open.style.top, 'menu opens below the trigger').toBe('144px');
    expect(open.style.left, 'inline-start edges meet in LTR').toBe('100px');
    expect(open.style.minInlineSize, 'no align, no width match').toBe('');
    expect(shown, 'a listbox is no popover').toEqual([]);
  });

  test('right to left aligns the menu to the trigger end edge and mirrors the direction', () => {
    boxes = [
      [ROOT, { left: 100, top: 100, width: 240, height: 40 }],
      ['[data-test-wu-dropdown-menu]', { left: 0, top: 0, width: 200, height: 120 }],
    ];
    renderWithServices(<Dropdown options={OPTIONS} placeholder="Pick" style={{ direction: 'rtl' }} />);

    fireEvent.click(el(TRIGGER));
    expect(menu()!.style.left, 'inline-start edges meet in RTL').toBe('140px');
    expect(menu()!.getAttribute('dir')).toBe('rtl');
  });

  test('selecting an item reports the value and option, closes and keeps focus on the trigger', () => {
    const onSelect = vi.fn();
    renderWithServices(<Dropdown options={OPTIONS} placeholder="Pick" onSelect={onSelect} />);

    el(TRIGGER).focus();
    fireEvent.click(el(TRIGGER));
    expect(items()).toHaveLength(3);
    fireEvent.click(items()[1]!);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0]![0]).toBe('b');
    expect(onSelect.mock.calls[0]![1]).toMatchObject({ value: 'b', label: 'Beta', item: OPTIONS[1] });
    expect(menu(), 'menu unmounts after select').toBeNull();
    expect(document.activeElement, 'focus returns to the trigger').toBe(el(TRIGGER));
    expect(el('[data-test-wu-dropdown-value]').textContent, 'uncontrolled, it keeps the pick').toBe('Beta');
  });

  test('focus inside the menu returns to the trigger on close', () => {
    renderWithServices(<Dropdown options={OPTIONS} searchThreshold={1} />);
    fireEvent.click(el(TRIGGER));
    const search = el('[data-test-wu-dropdown-search]');
    search.focus();
    fireEvent.click(items()[0]!);

    expect(document.activeElement).toBe(el(TRIGGER));
  });

  test('a menu block yields its own items, runs onOpen and closes after an item handler', () => {
    const onOpen = vi.fn();
    const picked: string[] = [];
    renderWithServices(
      <Dropdown
        onOpen={onOpen}
        trigger={(toggle) => (
          <button type="button" data-test-trigger="" onClick={toggle}>
            Menu
          </button>
        )}
        menu={(close) => (
          <>
            <button type="button" data-test-mark="" onClick={() => picked.push('mark')}>
              Mark
            </button>
            <button type="button" className="wu-dropdown-item" role="menuitem" data-test-first="" onClick={() => picked.push('a')}>
              A
            </button>
            <button type="button" className="wu-dropdown-item" role="menuitem" data-test-second="" onClick={() => picked.push('b')}>
              B
            </button>
            <button type="button" data-test-close="" onClick={close}>
              Close
            </button>
          </>
        )}
      />,
    );

    fireEvent.click(el('[data-test-trigger]'));
    expect(onOpen, 'onOpen runs on open').toHaveBeenCalledTimes(1);
    expect(menu()!.getAttribute('role')).toBe('menu');
    expect(menu()!.getAttribute('data-wu-menu-block')).toBe('true');
    expect(shown, 'shown so kit open styles apply').toEqual([menu()]);

    key(el('[data-test-trigger]'), 'ArrowDown');
    expect(document.activeElement, 'arrows move focus to the items').toBe(el('[data-test-first]'));
    key(menu()!, 'ArrowUp');
    expect(document.activeElement, 'arrows wrap').toBe(el('[data-test-second]'));
    key(menu()!, 'ArrowDown');
    expect(document.activeElement, 'down wraps to the first').toBe(el('[data-test-first]'));
    key(menu()!, 'ArrowUp');
    expect(document.activeElement, 'up steps back').toBe(el('[data-test-second]'));
    key(menu()!, 'ArrowUp');
    expect(document.activeElement, 'up from the second item steps back to the first').toBe(el('[data-test-first]'));
    key(menu()!, 'Enter');
    expect(menu(), 'Enter stays native').not.toBeNull();

    fireEvent.click(el('[data-test-mark]'));
    expect(menu(), 'a plain button inside the menu keeps it open').not.toBeNull();

    fireEvent.click(el('[data-test-second]'));
    expect(picked, 'item handlers run').toEqual(['mark', 'b']);
    expect(menu(), 'a menu item click closes the menu').toBeNull();
    expect(document.activeElement, 'focus went back to the trigger').toBe(el('[data-test-trigger]'));

    fireEvent.click(el('[data-test-trigger]'));
    fireEvent.click(el('[data-test-close]'));
    expect(menu(), 'the yielded close closes it').toBeNull();
  });

  test('a node trigger and a node menu render as given; the keyboard opens the menu', () => {
    renderWithServices(
      <Dropdown
        trigger={
          <button type="button" data-test-trigger="">
            Menu
          </button>
        }
        menu={
          <button type="button" className="wu-dropdown-item" role="menuitem" data-test-node-item="">
            Edit
          </button>
        }
      />,
    );

    key(el('[data-test-trigger]'), 'Enter');
    expect(menu()!.querySelector('[data-test-node-item]')).not.toBeNull();
    key(el('[data-test-trigger]'), 'ArrowUp');
    expect(document.activeElement).toBe(el('[data-test-node-item]'));
  });

  test('Escape closes the menu without reaching document listeners', () => {
    const spy = vi.fn();
    document.addEventListener('keydown', spy);
    renderWithServices(<Dropdown options={OPTIONS} placeholder="Pick" />);
    fireEvent.click(el(TRIGGER));
    expect(menu()).not.toBeNull();

    key(menu()!, 'Escape');
    expect(menu(), 'Escape closes the menu').toBeNull();
    expect(spy, 'Escape is stopped at the menu').not.toHaveBeenCalled();

    key(el(TRIGGER), 'Escape');
    expect(spy, 'a closed menu lets Escape through').toHaveBeenCalledTimes(1);
    document.removeEventListener('keydown', spy);
  });

  test('Escape with focus off the trigger closes only the menu and returns focus', () => {
    const spy = vi.fn();
    document.addEventListener('keydown', spy);
    renderWithServices(
      <>
        <input type="radio" name="pick" data-test-radio="" />
        <Dropdown options={OPTIONS} placeholder="Pick" />
      </>,
    );
    fireEvent.click(el(TRIGGER));
    el('[data-test-radio]').focus();
    expect(menu(), 'the menu stays open with focus elsewhere').not.toBeNull();

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    act(() => {
      el('[data-test-radio]').dispatchEvent(event);
    });
    expect(menu(), 'Escape closes the menu').toBeNull();
    expect(event.defaultPrevented, 'no dialog cancel follows').toBe(true);
    expect(spy, 'Escape stops before any dialog listener').not.toHaveBeenCalled();
    expect(document.activeElement, 'focus returns to the trigger').toBe(el(TRIGGER));
    document.removeEventListener('keydown', spy);
  });

  test('searchOnOpen loads results on open and pins the current pick on top', async () => {
    const terms: string[] = [];
    const onSelect = vi.fn();
    const onSearch = async (term: string) => {
      terms.push(term);
      return [
        { value: 'a', label: 'Alpha' },
        { value: 'b', label: 'Beta' },
      ];
    };
    renderWithServices(
      <Dropdown
        filterable
        remote
        searchOnOpen
        searchDebounce={0}
        value="x"
        selectedLabel="Picked"
        placeholder="Search"
        onSearch={onSearch}
        onSelect={onSelect}
      />,
    );

    const input = el<HTMLInputElement>(FILTER);
    expect(input.value, 'closed, the input shows the pick').toBe('Picked');
    await focusFilter();

    expect(terms, 'an empty search runs on open').toEqual(['']);
    expect(input.value, 'the input is ready for typing').toBe('');
    expect(input.placeholder, 'the current pick shows faded').toBe('Picked');
    expect(labels()).toEqual(['Picked', 'Alpha', 'Beta']);
    expect(items()[0]!.getAttribute('aria-checked')).toBe('true');
    expect(items()[0]!.querySelector('.wu-dropdown-check')).not.toBeNull();

    fireEvent.click(items()[0]!);
    expect(onSelect, 'the current pick is not re-selected').not.toHaveBeenCalled();
    expect(menu(), 'picking the current value closes the menu').toBeNull();
    expect(document.activeElement, 'the input keeps focus after a pick').toBe(input);

    fireEvent.click(input);
    expect(menu(), 'a click on the focused input opens the menu again').not.toBeNull();
    await flush();
  });

  test('searchOnOpen ticks the current pick in place when the results hold it', async () => {
    const onSearch = async () => [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Beta' },
    ];
    renderWithServices(<Dropdown filterable remote searchOnOpen value="b" selectedLabel="Beta" onSearch={onSearch} />);

    await focusFilter();

    expect(items(), 'no duplicate row').toHaveLength(2);
    expect(items()[1]!.getAttribute('aria-checked')).toBe('true');
  });

  test('a remote dropdown without searchOnOpen waits for typing', async () => {
    const onSearch = vi.fn(async () => []);
    renderWithServices(<Dropdown filterable remote value="x" selectedLabel="Picked" promptText="Type a name" onSearch={onSearch} />);

    await focusFilter();

    expect(onSearch).not.toHaveBeenCalled();
    expect(menu()!.textContent).toBe('Type a name');
    expect(menu()!.className).toBe('wu-autocomplete-empty');
  });

  test('the default prompt and a short term clear the remote list', async () => {
    const onSearch = vi.fn(async () => [{ value: 'a', label: 'Alpha' }]);
    renderWithServices(<Dropdown filterable remote minChars={3} searchDebounce={0} onSearch={onSearch} />);

    await focusFilter();
    expect(menu()!.textContent).toBe('Type to search');

    await type(FILTER, 'ab');
    expect(onSearch, 'below minChars no search runs').not.toHaveBeenCalled();
    expect(menu()!.textContent).toBe('No results found');
  });

  test('searchOnOpen fetches the first page once while typed terms always search', async () => {
    const terms: string[] = [];
    const onSearch = async (term: string) => {
      terms.push(term);
      return [{ value: 'a', label: 'Alpha' }];
    };
    renderWithServices(<Dropdown filterable remote searchOnOpen searchDebounce={0} onSearch={onSearch} />);

    await focusFilter();
    key(menu()!, 'Escape');
    act(() => el(FILTER).blur());
    await focusFilter();
    expect(menu()!.textContent, 'the cached page is shown again').toBe('Alpha');
    await type(FILTER, 'al');
    await type(FILTER, 'alp');

    expect(terms).toEqual(['', 'al', 'alp']);
  });

  test('a stale remote result is discarded', async () => {
    const first = deferred<DropdownEntry[]>();
    const second = deferred<DropdownEntry[]>();
    const onSearch = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    renderWithServices(<Dropdown filterable remote searchDebounce={0} onSearch={onSearch} />);

    await type(FILTER, 'al');
    await type(FILTER, 'be');
    await act(async () => {
      second.resolve([{ value: 'b', label: 'Beta' }]);
      first.resolve([{ value: 'a', label: 'Alpha' }]);
    });

    expect(labels()).toEqual(['Beta']);
  });

  test('typing restarts the debounce, so one search runs', async () => {
    const onSearch = vi.fn(async () => [{ value: 'a', label: 'Alpha' }]);
    renderWithServices(<Dropdown filterable remote searchDebounce={20} onSearch={onSearch} />);

    fireEvent.input(el(FILTER), { target: { value: 'al' } });
    fireEvent.input(el(FILTER), { target: { value: 'alp' } });
    await waitFor(() => expect(onSearch).toHaveBeenCalledTimes(1));
    expect(onSearch).toHaveBeenCalledWith('alp');
    await waitFor(() => expect(menu()!.textContent).toBe('Alpha'));
  });

  test('a remote search resolving nothing shows the empty text', async () => {
    renderWithServices(<Dropdown filterable remote searchDebounce={0} emptyText="Nobody" onSearch={async () => null} />);

    await type(FILTER, 'ab');

    expect(menu()!.textContent).toBe('Nobody');
  });

  test('closing during a remote search does not leave the menu searching', async () => {
    const pending = deferred<DropdownEntry[]>();
    renderWithServices(<Dropdown filterable remote minChars={2} searchDebounce={0} promptText="Type to search" onSearch={() => pending.promise} />);

    await type(FILTER, 'ab');
    expect(menu()!.textContent).toBe('Searching...');

    key(menu()!, 'Escape');
    await act(async () => pending.resolve([]));

    act(() => el(FILTER).blur());
    await focusFilter();
    expect(menu()!.textContent).toBe('Type to search');
  });

  test('a long selected label keeps the full text in title', () => {
    const label = 'QA2 Vendor Plumbing (PLUMBING, STRUCTURAL, CLEANING)';
    renderWithServices(<Dropdown align="start" options={[{ value: 'v', label }, ...OPTIONS]} value="v" />);

    const trigger = el(TRIGGER);
    const value = el('[data-test-wu-dropdown-value]');
    expect(trigger.getAttribute('title')).toBe(label);
    expect(value.className).toBe('wu-dropdown-value');
    expect(value.textContent).toBe(label);
    expect(value.hasAttribute('data-placeholder')).toBe(false);

    fireEvent.click(trigger);
    expect(items()[0]!.getAttribute('title')).toBe(label);
  });

  test('the trigger has no title until something is selected', () => {
    renderWithServices(<Dropdown options={OPTIONS} placeholder="Pick" />);
    expect(el(TRIGGER).hasAttribute('title')).toBe(false);
    expect(el('[data-test-wu-dropdown-value]').textContent).toBe('Pick');
  });

  test('without a placeholder the trigger reads Select...', () => {
    renderWithServices(<Dropdown options={OPTIONS} />);
    expect(el('[data-test-wu-dropdown-value]').textContent).toBe('Select...');
  });

  test('ariaLabel names the trigger button, not the wrapper', () => {
    renderWithServices(<Dropdown options={OPTIONS} ariaLabel="Status" />);
    expect(el(TRIGGER).getAttribute('aria-label')).toBe('Status');
    expect(el(ROOT).hasAttribute('aria-label')).toBe(false);
  });

  test('ariaLabel names the filter input', () => {
    renderWithServices(<Dropdown options={OPTIONS} filterable ariaLabel="Area" />);
    expect(el(FILTER).getAttribute('aria-label')).toBe('Area');
  });

  test('an empty-valued "All" option sets no trigger title', () => {
    renderWithServices(<Dropdown options={[{ value: '', label: 'All Statuses' }, ...OPTIONS]} value="" />);
    expect(el('[data-test-wu-dropdown-value]').textContent).toBe('All Statuses');
    expect(el(TRIGGER).hasAttribute('title')).toBe(false);
  });

  test('the trigger is a kit select button and keyboard highlight uses aria-selected', () => {
    renderWithServices(<Dropdown options={OPTIONS} placeholder="Pick" size="xs" status="error" />);

    const trigger = el(TRIGGER);
    expect(trigger.className).toBe('wu-select sm');
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(trigger.getAttribute('data-wu-status')).toBe('error');
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(el('[data-test-wu-dropdown-value]').getAttribute('data-placeholder')).toBe('true');

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(menu()!.className).toBe('wu-autocomplete-list');
    expect(menu()!.parentElement!.matches('.wu-layer > .wu-autocomplete'), 'the list is a child of .wu-autocomplete').toBe(true);
    key(trigger, 'ArrowDown');
    key(trigger, 'ArrowDown');

    const options = menu()!.querySelectorAll('.wu-autocomplete-option');
    expect(options[1]!.getAttribute('aria-selected')).toBe('true');
    expect(options[0]!.getAttribute('aria-selected')).toBe('false');
    expect(trigger.getAttribute('aria-activedescendant')).toBe(options[1]!.id);
  });

  test('sizes fold into sm and lg on the trigger; md and unknown sizes add none', () => {
    const cases: Record<string, string> = { xs: 'wu-select sm', sm: 'wu-select sm', md: 'wu-select', lg: 'wu-select lg', xl: 'wu-select lg', huge: 'wu-select' };
    for (const [size, classes] of Object.entries(cases)) {
      const { unmount } = renderWithServices(<Dropdown options={OPTIONS} size={size} />);
      expect(el(TRIGGER).className, size).toBe(classes);
      unmount();
    }
  });

  test('the highlighted option scrolls into view after a frame', async () => {
    renderWithServices(<Dropdown options={OPTIONS} />);
    fireEvent.click(el(TRIGGER));
    key(el(TRIGGER), 'ArrowDown');
    await flush();

    expect(scrolled).toEqual([items()[0]]);
  });

  test('aria-controls names the listbox only while it exists, and search mode has one combobox', () => {
    const { unmount } = renderWithServices(<Dropdown options={OPTIONS} placeholder="Pick" />);
    const trigger = el(TRIGGER);
    expect(trigger.getAttribute('role')).toBe('combobox');
    expect(trigger.hasAttribute('aria-controls'), 'closed: no listbox to point at').toBe(false);
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-controls')).toBe(menu()!.querySelector('[role="listbox"]')!.id);
    fireEvent.click(trigger);
    expect(menu(), 'a second click closes it').toBeNull();
    unmount();

    renderWithServices(<Dropdown options={OPTIONS} searchThreshold={1} />);
    const searchTrigger = el(TRIGGER);
    fireEvent.click(searchTrigger);
    expect(searchTrigger.hasAttribute('role')).toBe(false);
    expect(searchTrigger.hasAttribute('aria-controls')).toBe(false);
    expect(document.querySelectorAll('[role="combobox"]'), 'only the search input is a combobox').toHaveLength(1);
    const search = el('[data-test-wu-dropdown-search]');
    expect(search.getAttribute('aria-controls')).toBe(menu()!.querySelector('[role="listbox"]')!.id);
    expect(search.getAttribute('placeholder')).toBe('Search...');
    expect(search.closest('.wu-dropdown-search')).not.toBeNull();
  });

  test('the in-menu search takes focus on open, filters by label and group, and arrows from it', async () => {
    renderWithServices(
      <Dropdown
        options={[
          { value: 'a', label: 'Alpha', group: 'Greek' },
          { value: 'b', label: 'Bravo', group: 'Nato' },
          { value: 'c', label: 'Charlie', group: 'Nato' },
        ]}
        searchThreshold={2}
      />,
    );
    fireEvent.click(el(TRIGGER));
    await flush();
    const search = el<HTMLInputElement>('[data-test-wu-dropdown-search]');
    expect(document.activeElement, 'the search took focus').toBe(search);

    fireEvent.input(search, { target: { value: 'nato' } });
    expect(labels(), 'a group name matches its options').toEqual(['Bravo', 'Charlie']);

    key(search, 'ArrowDown');
    expect(highlighted(), 'one step, not two').toBe('Bravo');
    expect(search.getAttribute('aria-activedescendant')).toBe(items()[0]!.id);

    fireEvent.input(search, { target: { value: 'zulu' } });
    expect(menu()!.querySelector('.wu-dropdown-empty')!.textContent).toBe('No results found');
    expect(menu()!.className, 'the search keeps the list shape').toBe('wu-autocomplete-list');

    fireEvent.input(search, { target: { value: null } });
    expect(items(), 'an empty value clears the search').toHaveLength(3);
  });

  test('a press on an option keeps focus where it is; a press on the search input does not', () => {
    renderWithServices(<Dropdown options={OPTIONS} searchThreshold={1} />);
    fireEvent.click(el(TRIGGER));

    expect(fireEvent.mouseDown(items()[0]!), 'the option press is canceled').toBe(false);
    expect(fireEvent.mouseDown(el('[data-test-wu-dropdown-search]')), 'the input press is native').toBe(true);
  });

  test('a filterable input points aria-controls at the listbox only while it is open', async () => {
    renderWithServices(<Dropdown options={OPTIONS} filterable size="xl" status="warning" />);
    const input = el(FILTER);
    expect(input.hasAttribute('aria-controls')).toBe(false);
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.getAttribute('placeholder')).toBe('Search...');
    expect(input.getAttribute('data-wu-status')).toBe('warning');
    expect(input.closest('.wu-input-affix')!.className, 'the size goes to the input wrapper').toBe('wu-input-affix lg');

    await focusFilter();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(input.getAttribute('aria-controls')).toBe(menu()!.querySelector('[role="listbox"]')!.id);
    expect(menu()!.querySelector('[data-test-wu-dropdown-search]'), 'no in-menu search').toBeNull();
  });

  test('the filter placeholder is the given placeholder', () => {
    renderWithServices(<Dropdown options={OPTIONS} filterable placeholder="Find" />);
    expect(el(FILTER).getAttribute('placeholder')).toBe('Find');
  });

  test('a custom trigger renders a kit action menu with menu items', () => {
    const onSelect = vi.fn();
    renderWithServices(
      <Dropdown
        options={[{ value: 'edit', label: 'Edit', icon: '✎' }, { separator: true }, { value: 'delete', label: 'Delete', danger: true }]}
        onSelect={onSelect}
        trigger={(toggle, isOpen) => (
          <button type="button" data-test-actions="" aria-expanded={isOpen ? 'true' : 'false'} onClick={toggle}>
            More
          </button>
        )}
      />,
    );

    fireEvent.click(el('[data-test-actions]'));
    expect(el('[data-test-actions]').getAttribute('aria-expanded')).toBe('true');
    expect(menu()!.className).toBe('wu-dropdown');
    expect(menu()!.getAttribute('role')).toBe('menu');
    expect(menu()!.getAttribute('popover')).toBe('manual');
    expect(menu()!.id).not.toBe('');
    expect(menu()!.hasAttribute('data-wu-menu-block')).toBe(false);
    expect(shown, 'shown so kit open styles apply').toEqual([menu()]);
    expect(menu()!.querySelectorAll('hr.wu-dropdown-separator')).toHaveLength(1);
    const menuItems = menu()!.querySelectorAll<HTMLButtonElement>('.wu-dropdown-item[role="menuitem"]');
    expect(menuItems).toHaveLength(2);
    expect(menuItems[0]!.getAttribute('tabindex')).toBe('-1');
    expect(menuItems[0]!.querySelector('.wu-dropdown-icon')!.textContent).toBe('✎');
    expect(menuItems[0]!.querySelector('.wu-dropdown-label')!.textContent).toBe('Edit');
    expect(menuItems[1]!.className).toBe('wu-dropdown-item danger');

    fireEvent.click(menuItems[0]!.querySelector('.wu-dropdown-label')!);
    expect(menu(), 'a click on an options item inside the menu closes it once').toBeNull();
    expect(onSelect).toHaveBeenLastCalledWith('edit', expect.objectContaining({ value: 'edit' }));

    fireEvent.click(el('[data-test-actions]'));
    fireEvent.click(menu()!.querySelectorAll('.wu-dropdown-item')[1]!);
    expect(onSelect).toHaveBeenLastCalledWith('delete', expect.objectContaining({ danger: true }));
  });

  test('a custom trigger with grouped options and with none', () => {
    const { unmount } = renderWithServices(
      <Dropdown
        options={[
          { value: 'a', label: 'Alpha', group: 'One' },
          { value: 'b', label: 'Beta', group: 'Two' },
        ]}
        trigger={(toggle) => (
          <button type="button" data-test-actions="" onClick={toggle}>
            More
          </button>
        )}
      />,
    );
    fireEvent.click(el('[data-test-actions]'));
    expect([...menu()!.querySelectorAll('.wu-dropdown-group')].map((g) => g.textContent)).toEqual(['One', 'Two']);
    unmount();

    renderWithServices(
      <Dropdown
        options={[]}
        emptyText="No actions"
        trigger={(toggle) => (
          <button type="button" data-test-actions="" onClick={toggle}>
            More
          </button>
        )}
      />,
    );
    fireEvent.click(el('[data-test-actions]'));
    expect(menu()!.querySelector('p.wu-dropdown-empty[role="status"]')!.textContent).toBe('No actions');
  });

  test('with no options and no search the panel is the kit empty message', () => {
    renderWithServices(<Dropdown options={[]} emptyText="Nothing here" />);

    fireEvent.click(el(TRIGGER));
    expect(menu()!.className).toBe('wu-autocomplete-empty');
    expect(menu()!.getAttribute('role')).toBe('status');
    expect(menu()!.textContent).toBe('Nothing here');
    expect(menu()!.parentElement!.matches('.wu-autocomplete')).toBe(true);
  });

  test('without options the menu says No results found', () => {
    renderWithServices(<Dropdown />);
    fireEvent.click(el(TRIGGER));
    expect(menu()!.textContent).toBe('No results found');
  });

  test('placement up opens the menu above the trigger and end aligns its end edge', () => {
    boxes = [
      [ROOT, { left: 100, top: 400, width: 240, height: 40 }],
      ['[data-test-wu-dropdown-menu]', { left: 0, top: 0, width: 200, height: 120 }],
    ];
    const { unmount } = renderWithServices(<Dropdown options={OPTIONS} placement="up" />);
    fireEvent.click(el(TRIGGER));
    expect(menu()!.dataset.placement).toBe('top');
    expect(menu()!.style.top, 'menu sits above').toBe('276px');
    unmount();

    renderWithServices(<Dropdown options={OPTIONS} placement="end" />);
    fireEvent.click(el(TRIGGER));
    expect(menu()!.dataset.placement).toBe('bottom');
    expect(menu()!.style.left, 'end edges meet').toBe('140px');
  });

  test('placement start and unknown words render the default placement', () => {
    boxes = [
      [ROOT, { left: 100, top: 100, width: 240, height: 40 }],
      ['[data-test-wu-dropdown-menu]', { left: 0, top: 0, width: 200, height: 120 }],
    ];
    for (const placement of ['start', 'down']) {
      const { unmount } = renderWithServices(<Dropdown options={OPTIONS} placement={placement} />);
      fireEvent.click(el(TRIGGER));
      expect(menu()!.dataset.placement, placement).toBe('bottom');
      expect(menu()!.style.left, placement).toBe('100px');
      unmount();
    }
  });

  test('align sets data-wu-align and matches the menu width; unknown values set none', () => {
    boxes = [[ROOT, { left: 100, top: 100, width: 240, height: 40 }]];
    for (const align of ['start', 'center', 'end']) {
      const { unmount } = renderWithServices(<Dropdown options={OPTIONS} align={align} />);
      expect(el(ROOT).getAttribute('data-wu-align')).toBe(align);
      fireEvent.click(el(TRIGGER));
      expect(menu()!.style.minInlineSize, align).toBe('240px');
      unmount();
    }
    renderWithServices(<Dropdown options={OPTIONS} align="middle" />);
    expect(el(ROOT).hasAttribute('data-wu-align')).toBe(false);
  });

  test('optionsAlign sets the menu text alignment; unknown values set none', () => {
    for (const optionsAlign of ['start', 'center', 'end']) {
      const { unmount } = renderWithServices(<Dropdown options={OPTIONS} optionsAlign={optionsAlign} />);
      fireEvent.click(el(TRIGGER));
      expect(menu()!.getAttribute('data-wu-options-align')).toBe(optionsAlign);
      unmount();
    }

    renderWithServices(<Dropdown options={OPTIONS} optionsAlign="middle" />);
    fireEvent.click(el(TRIGGER));
    expect(menu()!.hasAttribute('data-wu-options-align')).toBe(false);
  });

  test('disabled disables the trigger and the keyboard cannot open it', () => {
    renderWithServices(<Dropdown options={OPTIONS} disabled />);

    expect(el<HTMLButtonElement>(TRIGGER).disabled).toBe(true);
    key(el(ROOT), 'ArrowDown');
    expect(menu(), 'the menu stays closed').toBeNull();
  });

  test('a disabled filter input does not open on focus', () => {
    renderWithServices(<Dropdown options={OPTIONS} filterable disabled />);
    expect(el<HTMLInputElement>(FILTER).disabled).toBe(true);
    fireEvent.focusIn(el(FILTER));
    expect(menu()).toBeNull();
  });

  test('invalid and valid alias error and success on the trigger', () => {
    renderWithServices(
      <>
        <Dropdown options={OPTIONS} invalid className="bad" />
        <Dropdown options={OPTIONS} valid className="good" />
        <Dropdown options={OPTIONS} status="loud" className="none" />
      </>,
    );

    expect(el(`.bad ${TRIGGER}`).getAttribute('aria-invalid')).toBe('true');
    expect(el(`.bad ${TRIGGER}`).getAttribute('data-wu-status')).toBe('error');
    expect(el(`.good ${TRIGGER}`).getAttribute('data-wu-status')).toBe('success');
    expect(el(`.good ${TRIGGER}`).hasAttribute('aria-invalid')).toBe(false);
    expect(el(`.none ${TRIGGER}`).hasAttribute('data-wu-status'), 'an unknown status renders none').toBe(false);
    expect(el('.bad').className, 'className is appended to the root').toBe('wu-dropdown-wrap bad');
  });

  test('searchable false hides the in-menu search and searchPlaceholder labels it', () => {
    const many = 'abcdefghij'.split('').map((l) => ({ value: l, label: `Item ${l}` }));
    const { unmount } = renderWithServices(<Dropdown options={many} searchPlaceholder="Find a unit" />);
    fireEvent.click(el(TRIGGER));
    expect(el('[data-test-wu-dropdown-search]').getAttribute('placeholder')).toBe('Find a unit');
    unmount();

    renderWithServices(<Dropdown options={many} searchable={false} />);
    fireEvent.click(el(TRIGGER));
    expect(menu(), 'the menu is open').not.toBeNull();
    expect(document.querySelector('[data-test-wu-dropdown-search]')).toBeNull();
  });

  test('filter replaces the built-in match', () => {
    const terms: string[] = [];
    const startsWith = (options: Array<{ label: unknown }>, term: string) => {
      terms.push(term);
      return options.filter((o) => String(o.label).toLowerCase().startsWith(term));
    };
    renderWithServices(<Dropdown options={OPTIONS} filterable filter={startsWith as never} />);

    fireEvent.input(el(FILTER), { target: { value: 'a' } });

    expect(terms).toEqual(['a']);
    expect(labels(), 'Gamma contains an a but does not start with one').toEqual(['Alpha']);
  });

  test('allowCreate offers an Add row and onCreate selects the created option', async () => {
    const terms: string[] = [];
    const onSelect = vi.fn();
    const onCreate = async (term: string) => {
      terms.push(term);
      return { value: 'd', label: term };
    };
    renderWithServices(<Dropdown options={OPTIONS} filterable allowCreate onCreate={onCreate} onSelect={onSelect} />);

    await type(FILTER, 'beta');
    expect(menu()!.textContent!.includes('Add "beta"'), 'no create row for an existing label').toBe(false);

    await type(FILTER, 'Delta');
    const createRow = items().find((item) => item.textContent!.trim() === 'Add "Delta"')!;
    expect(createRow.className).toBe('wu-autocomplete-option create');
    expect(createRow.hasAttribute('data-test-wu-dropdown-create')).toBe(true);
    await act(async () => {
      fireEvent.click(createRow);
    });

    expect(terms).toEqual(['Delta']);
    expect(onSelect.mock.calls).toEqual([['d', { value: 'd', label: 'Delta' }]]);
    expect(menu()).toBeNull();
    expect(el<HTMLInputElement>(FILTER).value, 'uncontrolled, the created value is kept').toBe('');
  });

  test('a created option resolved with an id selects that id', async () => {
    const onSelect = vi.fn();
    renderWithServices(<Dropdown options={OPTIONS} filterable allowCreate onCreate={async (term) => ({ id: 9, label: term })} onSelect={onSelect} />);

    await type(FILTER, 'Omega');
    await act(async () => {
      fireEvent.click(el('[data-test-wu-dropdown-create]'));
    });

    expect(onSelect.mock.calls[0]![0]).toBe(9);
  });

  test('while a create is pending the row reads Creating... and is disabled', async () => {
    const pending = deferred<{ value: string; label: string }>();
    renderWithServices(<Dropdown options={OPTIONS} filterable allowCreate onCreate={() => pending.promise} />);

    await type(FILTER, 'Delta');
    fireEvent.click(el('[data-test-wu-dropdown-create]'));

    const row = el('[data-test-wu-dropdown-create]');
    expect(row.textContent).toBe('Creating...');
    expect(row.getAttribute('aria-disabled')).toBe('true');
    await act(async () => pending.resolve({ value: 'd', label: 'Delta' }));
  });

  test('onClear fires when the filter input clear button is pressed', () => {
    const onClear = vi.fn();
    renderWithServices(<Dropdown options={OPTIONS} filterable value="b" onClear={onClear} />);

    expect(el<HTMLInputElement>(FILTER).value).toBe('Beta');
    fireEvent.click(el('[data-test-wu-input-clear]'));

    expect(onClear).toHaveBeenCalledTimes(1);
  });

  test('erasing a remote pick from the input reports onClear', () => {
    const onClear = vi.fn();
    renderWithServices(<Dropdown filterable remote value="x" selectedLabel="Picked" onClear={onClear} onSearch={async () => []} />);

    fireEvent.input(el(FILTER), { target: { value: ' ' } });
    expect(menu(), 'typing opens the menu').not.toBeNull();
    expect(onClear).toHaveBeenCalledTimes(1);

    fireEvent.input(el(FILTER), { target: { value: 'p' } });
    expect(onClear, 'a typed term is no clear').toHaveBeenCalledTimes(1);
  });

  test('uncontrolled, clearing the filter forgets the pick', () => {
    renderWithServices(<Dropdown options={OPTIONS} filterable />);
    act(() => el(FILTER).focus());
    fireEvent.click(items()[1]!);
    expect(el<HTMLInputElement>(FILTER).value).toBe('Beta');

    fireEvent.click(el('[data-test-wu-input-clear]'));
    expect(menu(), 'the clear button focuses the input, which opens the menu').not.toBeNull();
    key(el(FILTER), 'Escape');
    expect(menu()).toBeNull();
    expect(el<HTMLInputElement>(FILTER).value, 'the pick is forgotten').toBe('');
  });

  test('a click outside closes the open menu', () => {
    renderWithServices(
      <>
        <Dropdown options={OPTIONS} />
        <button type="button" data-test-outside="">
          Outside
        </button>
      </>,
    );

    fireEvent.click(el('[data-test-outside]'));
    fireEvent.click(el(TRIGGER));
    expect(menu(), 'open').not.toBeNull();
    fireEvent.click(el('[data-test-outside]'));

    expect(menu(), 'closed by the outside click').toBeNull();
  });

  test('options of one group stay together under one heading', () => {
    renderWithServices(
      <Dropdown
        options={[
          { value: 'a', label: 'Alpha', group: 'One' },
          { value: 'b', label: 'Beta', group: 'Two' },
          { value: 'c', label: 'Gamma', group: 'One' },
          { value: 'd', label: 'Delta' },
        ]}
      />,
    );
    fireEvent.click(el(TRIGGER));

    const rows = [...menu()!.querySelectorAll('.wu-dropdown-group, [data-test-wu-dropdown-item]')].map((node) => node.textContent!.trim());
    expect(rows).toEqual(['One', 'Alpha', 'Gamma', 'Two', 'Beta', 'Delta']);
    expect(menu()!.querySelector('.wu-dropdown-group')!.getAttribute('role')).toBe('presentation');
  });

  test('string options, separators and labels that fall back to the value', () => {
    renderWithServices(<Dropdown options={['One', { separator: true }, { value: 'two' }, { value: 'x', label: 'Ex', icon: '★' }]} value="two" />);

    expect(el('[data-test-wu-dropdown-value]').textContent).toBe('two');
    fireEvent.click(el(TRIGGER));
    expect(labels()).toEqual(['One', 'two', '★Ex']);
    expect(menu()!.querySelectorAll('hr.wu-dropdown-separator')).toHaveLength(1);
    expect(items()[2]!.querySelector('.wu-dropdown-icon')!.getAttribute('aria-hidden')).toBe('true');
    expect(items()[1]!.getAttribute('aria-checked')).toBe('true');
    expect(items()[0]!.hasAttribute('aria-checked')).toBe(false);

    key(el(TRIGGER), 'ArrowDown');
    key(el(TRIGGER), 'ArrowDown');
    expect(highlighted(), 'the separator is skipped').toBe('two');
  });

  test('an option without a label or value has no title', () => {
    renderWithServices(<Dropdown options={[{ group: null }]} />);
    fireEvent.click(el(TRIGGER));
    expect(items()[0]!.hasAttribute('title')).toBe(false);
  });

  test('a disabled option cannot be picked', () => {
    const onSelect = vi.fn();
    renderWithServices(
      <Dropdown
        options={[
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta', disabled: true },
        ]}
        onSelect={onSelect}
      />,
    );
    fireEvent.click(el(TRIGGER));
    const beta = items()[1]!;
    expect(beta.getAttribute('aria-disabled')).toBe('true');

    fireEvent.click(beta);

    expect(onSelect).not.toHaveBeenCalled();
    expect(menu(), 'the menu stays open').not.toBeNull();
  });

  test('ArrowUp from the first option wraps to the last, Enter picks it and Tab closes the menu', () => {
    const onSelect = vi.fn();
    renderWithServices(<Dropdown options={OPTIONS} onSelect={onSelect} />);
    const trigger = el(TRIGGER);

    fireEvent.click(trigger);
    key(trigger, 'ArrowDown');
    key(trigger, 'ArrowUp');
    expect(items()[2]!.getAttribute('aria-selected')).toBe('true');
    key(trigger, 'Enter');

    expect(onSelect.mock.calls[0]![0]).toBe('c');
    expect(menu()).toBeNull();

    fireEvent.click(trigger);
    key(trigger, 'Tab');
    expect(menu(), 'Tab closes the menu').toBeNull();
  });

  test('Enter with nothing highlighted keeps the menu open, and other keys do nothing', () => {
    const onSelect = vi.fn();
    renderWithServices(<Dropdown options={OPTIONS} onSelect={onSelect} />);
    fireEvent.click(el(TRIGGER));

    key(el(TRIGGER), 'Enter');
    key(el(TRIGGER), ' ');
    key(el(TRIGGER), 'x');
    expect(onSelect).not.toHaveBeenCalled();
    expect(menu()).not.toBeNull();

    fireEvent.click(el(TRIGGER));
    key(el(TRIGGER), 'x');
    expect(menu(), 'other keys do not open it').toBeNull();
  });

  test('ArrowDown in an action menu moves focus onto the item', async () => {
    renderWithServices(
      <Dropdown
        options={OPTIONS}
        trigger={(toggle) => (
          <button type="button" data-test-actions="" onClick={toggle}>
            More
          </button>
        )}
      />,
    );

    fireEvent.click(el('[data-test-actions]'));
    key(el('[data-test-actions]'), 'ArrowDown');
    await flush();

    expect(document.activeElement).toBe(items()[0]);
    expect(scrolled, 'an action menu does not scroll').toEqual([]);
  });

  test('a highlight scheduled just before the menu closes is dropped', async () => {
    renderWithServices(<Dropdown options={OPTIONS} />);
    fireEvent.click(el(TRIGGER));

    key(el(TRIGGER), 'ArrowDown');
    key(el(TRIGGER), 'Tab');
    await flush();

    expect(menu(), 'closed').toBeNull();
    expect(scrolled, 'the deferred scroll found no option').toEqual([]);
  });

  test('Tab closes a menu block', () => {
    renderWithServices(
      <Dropdown
        trigger={(toggle) => (
          <button type="button" data-test-actions="" onClick={toggle}>
            More
          </button>
        )}
        menu={
          <button type="button" role="menuitem" className="wu-dropdown-item">
            Edit
          </button>
        }
      />,
    );

    fireEvent.click(el('[data-test-actions]'));
    expect(menu()).not.toBeNull();
    key(menu()!, 'Tab');

    expect(menu()).toBeNull();
  });

  test('onCreate resolving null closes the menu without selecting', async () => {
    const onSelect = vi.fn();
    renderWithServices(<Dropdown options={OPTIONS} filterable allowCreate onCreate={async () => null} onSelect={onSelect} />);

    await type(FILTER, 'Delta');
    await act(async () => {
      fireEvent.click(el('[data-test-wu-dropdown-create]'));
    });
    await waitFor(() => expect(menu()).toBeNull());

    expect(onSelect).not.toHaveBeenCalled();
  });

  test('a create that resolves after the dropdown is gone selects nothing', async () => {
    const onSelect = vi.fn();
    const pending = deferred<{ value: string; label: string }>();
    function App() {
      const [show, setShow] = useState(true);
      return (
        <>
          <button type="button" data-test-hide="" onClick={() => setShow(false)}>
            Hide
          </button>
          {show && <Dropdown options={OPTIONS} filterable allowCreate onCreate={() => pending.promise} onSelect={onSelect} />}
        </>
      );
    }
    renderWithServices(<App />);

    await type(FILTER, 'Delta');
    fireEvent.click(el('[data-test-wu-dropdown-create]'));
    fireEvent.click(el('[data-test-hide]'));
    await act(async () => pending.resolve({ value: 'd', label: 'Delta' }));

    expect(onSelect).not.toHaveBeenCalled();
  });

  test('a remote search that resolves after the dropdown is gone changes nothing', async () => {
    const pending = deferred<DropdownEntry[]>();
    const failing = deferred<DropdownEntry[]>();
    const onSearch = vi.fn().mockReturnValueOnce(pending.promise).mockReturnValueOnce(failing.promise);
    function App() {
      const [show, setShow] = useState(true);
      return (
        <>
          <button type="button" data-test-hide="" onClick={() => setShow(false)}>
            Hide
          </button>
          {show && <Dropdown filterable remote searchDebounce={0} onSearch={onSearch} data-test-one="" />}
          {show && <Dropdown filterable remote searchDebounce={0} onSearch={onSearch} data-test-two="" />}
        </>
      );
    }
    renderWithServices(<App />);

    await type(`[data-test-one] ${FILTER}`, 'ab');
    await type(`[data-test-two] ${FILTER}`, 'ab');
    fireEvent.click(el('[data-test-hide]'));
    await act(async () => {
      pending.resolve([{ value: 'a', label: 'Alpha' }]);
      failing.reject(new Error('offline'));
    });

    expect(onSearch).toHaveBeenCalledTimes(2);
  });

  test('a second activation of the Add row before it re-renders starts no second create', async () => {
    const terms: string[] = [];
    const pending = deferred<{ value: string; label: string }>();
    const onCreate = (term: string) => {
      terms.push(term);
      return pending.promise;
    };
    renderWithServices(<Dropdown options={OPTIONS} filterable allowCreate onCreate={onCreate} />);

    await type(FILTER, 'Delta');
    const createRow = el('[data-test-wu-dropdown-create]');
    act(() => {
      createRow.click();
      createRow.click();
    });
    expect(terms, 'only the first activation calls onCreate').toEqual(['Delta']);

    await act(async () => pending.resolve({ value: 'd', label: 'Delta' }));
  });

  test('with minChars 0 an empty term renders no create row', async () => {
    const onCreate = vi.fn(async () => null);
    renderWithServices(<Dropdown options={OPTIONS} filterable allowCreate minChars={0} onCreate={onCreate} />);

    await focusFilter();
    expect(menu(), 'the menu is open').not.toBeNull();
    expect(document.querySelector('[data-test-wu-dropdown-create]'), 'no empty Add row').toBeNull();

    await type(FILTER, '   ');
    expect(document.querySelector('[data-test-wu-dropdown-create]'), 'spaces are not a term').toBeNull();

    await type(FILTER, 'D');
    expect(el('[data-test-wu-dropdown-create]').textContent, 'one typed letter offers the row').toBe('Add "D"');
    expect(onCreate).not.toHaveBeenCalled();
  });

  test('a term shorter than minChars offers no create row', async () => {
    renderWithServices(<Dropdown options={OPTIONS} filterable allowCreate minChars={3} onCreate={async () => null} />);

    await type(FILTER, 'De');
    expect(document.querySelector('[data-test-wu-dropdown-create]')).toBeNull();
    await type(FILTER, 'Del');
    expect(document.querySelector('[data-test-wu-dropdown-create]')).not.toBeNull();
  });

  test('ArrowUp with nothing highlighted lands on the last option', () => {
    renderWithServices(<Dropdown options={OPTIONS} />);

    fireEvent.click(el(TRIGGER));
    key(el(TRIGGER), 'ArrowUp');
    expect(items()[2]!.getAttribute('aria-selected')).toBe('true');
    expect(items()[1]!.getAttribute('aria-selected')).toBe('false');
  });

  test('ArrowUp on a closed trigger opens the menu with nothing highlighted', () => {
    renderWithServices(<Dropdown options={OPTIONS} />);

    key(el(TRIGGER), 'ArrowUp');
    expect(menu()).not.toBeNull();
    expect(highlighted()).toBeUndefined();
    key(el(TRIGGER), 'ArrowUp');
    expect(highlighted(), 'the next ArrowUp lands on the last option').toBe('Gamma');
  });

  test('arrow keys skip disabled options in both directions, and do nothing when every option is disabled', () => {
    const { unmount } = renderWithServices(
      <Dropdown
        options={[
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta', disabled: true },
          { value: 'c', label: 'Gamma' },
          { value: 'd', label: 'Delta', disabled: true },
        ]}
      />,
    );
    const trigger = el(TRIGGER);

    fireEvent.click(trigger);
    key(trigger, 'ArrowUp');
    expect(highlighted(), 'up from nothing skips the disabled last row').toBe('Gamma');
    key(trigger, 'ArrowUp');
    expect(highlighted(), 'up skips Beta').toBe('Alpha');
    key(trigger, 'ArrowDown');
    expect(highlighted(), 'down skips Beta').toBe('Gamma');
    key(trigger, 'ArrowDown');
    expect(highlighted(), 'down skips Delta and wraps').toBe('Alpha');
    unmount();

    renderWithServices(<Dropdown options={[{ value: 'a', label: 'Alpha', disabled: true }]} />);
    fireEvent.click(el(TRIGGER));
    key(el(TRIGGER), 'ArrowDown');
    expect(highlighted()).toBeUndefined();
  });

  test('Enter on an option or the Add row keeps focus on the filter input', async () => {
    const onSelect = vi.fn();
    const onCreate = async (term: string) => ({ value: 'new', label: term });
    renderWithServices(<Dropdown options={OPTIONS} filterable allowCreate onCreate={onCreate} onSelect={onSelect} />);
    const input = el(FILTER);
    act(() => input.focus());

    await type(FILTER, 'Gamma');
    key(input, 'ArrowDown');
    key(input, 'Enter');
    expect(onSelect.mock.calls.map(([value]) => value)).toEqual(['c']);
    expect(menu(), 'the pick closed the menu').toBeNull();
    expect(document.activeElement, 'focus stays on the input').toBe(input);

    await type(FILTER, 'Omega');
    key(input, 'ArrowDown');
    await act(async () => {
      key(input, 'Enter');
    });
    await waitFor(() => expect(menu()).toBeNull());
    expect(onSelect.mock.calls.map(([value]) => value)).toEqual(['c', 'new']);
    expect(document.activeElement, 'focus stays on the input after a create').toBe(input);
  });

  test('a rejected remote search shows the empty text', async () => {
    renderWithServices(<Dropdown filterable remote searchDebounce={0} onSearch={() => Promise.reject(new Error('offline'))} />);

    await type(FILTER, 'ab');
    await waitFor(() => expect(menu()!.textContent).toContain('No results found'));

    expect(document.querySelector(ITEM)).toBeNull();
  });

  test('a remote search without onSearch shows no results', async () => {
    renderWithServices(<Dropdown filterable remote searchDebounce={0} />);

    await type(FILTER, 'ab');

    expect(menu()!.textContent).toBe('No results found');
  });

  test('a focus event on an already open filter input does not load the first page again', async () => {
    const terms: string[] = [];
    const onSearch = (term: string) => {
      terms.push(term);
      return new Promise<DropdownEntry[]>(() => {});
    };
    renderWithServices(<Dropdown filterable remote searchOnOpen onSearch={onSearch} />);

    await focusFilter();
    expect(menu(), 'focus opens the menu').not.toBeNull();
    fireEvent.focusIn(el(FILTER));

    expect(terms, 'the first page was requested once').toEqual(['']);
  });

  test('inside an open dialog the menu renders in the dialog layer', () => {
    renderWithServices(
      <>
        <LayerHost />
        <ConfirmModal open title="Edit">
          <Dropdown options={OPTIONS} />
        </ConfirmModal>
      </>,
    );

    fireEvent.click(el(TRIGGER));
    expect(menu()!.closest('dialog')).not.toBeNull();
  });

  test('it closes once the trigger scrolls out of view', async () => {
    boxes = [[ROOT, { left: 0, top: 100, width: 200, height: 40 }]];
    renderWithServices(<Dropdown options={OPTIONS} />);
    fireEvent.click(el(TRIGGER));
    await nextFrame();

    boxes = [[ROOT, { left: 0, top: -100, width: 200, height: 40 }]];
    window.dispatchEvent(new Event('scroll'));
    await nextFrame();

    expect(menu(), 'the anchor dismissed it').toBeNull();
  });

  test('controlled value wins over the last pick', () => {
    const onSelect = vi.fn();
    renderWithServices(<Dropdown options={OPTIONS} value="a" onSelect={onSelect} />);
    fireEvent.click(el(TRIGGER));
    fireEvent.click(items()[2]!);

    expect(onSelect.mock.calls[0]![0]).toBe('c');
    expect(el('[data-test-wu-dropdown-value]').textContent, 'the caller did not move the value').toBe('Alpha');
  });

  test('a caller keeping the value in state follows onSelect', () => {
    function App() {
      const [value, setValue] = useState<unknown>('a');
      return <Dropdown options={OPTIONS} value={value} onSelect={setValue} />;
    }
    renderWithServices(<App />);
    fireEvent.click(el(TRIGGER));
    fireEvent.click(items()[1]!);

    expect(el('[data-test-wu-dropdown-value]').textContent).toBe('Beta');
  });

  test('a value missing from the options shows selectedLabel', () => {
    renderWithServices(<Dropdown options={OPTIONS} value="zz" selectedLabel="Remote pick" />);
    expect(el('[data-test-wu-dropdown-value]').textContent).toBe('Remote pick');
    expect(el(TRIGGER).getAttribute('title')).toBe('Remote pick');
  });

  test('a value with no label anywhere has no title', () => {
    renderWithServices(<Dropdown options={OPTIONS} value="zz" placeholder="Pick" />);
    expect(el(TRIGGER).hasAttribute('title')).toBe(false);
    expect(el('[data-test-wu-dropdown-value]').textContent).toBe('Pick');
  });

  test('rest props land on the root', () => {
    renderWithServices(<Dropdown options={OPTIONS} data-test-mine="" id="area" />);
    expect(el(ROOT).getAttribute('data-test-mine')).toBe('');
    expect(el(ROOT).id).toBe('area');
  });

  test('a ref reaches the root, and the menu still opens against it', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithServices(<Dropdown options={OPTIONS} ref={ref} />);
    expect(ref.current).toBe(el(ROOT));

    fireEvent.click(el(TRIGGER));
    expect(menu()).not.toBeNull();
  });

  test('it needs a WovenProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Dropdown options={OPTIONS} />)).toThrow(/WovenProvider/);
  });
});
