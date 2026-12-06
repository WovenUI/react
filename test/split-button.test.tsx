import { fireEvent } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { LayerHost } from '../src/components/layer-host';
import { SplitButton } from '../src/components/split-button';
import { renderWithServices } from './helpers';

const ROOT = '[data-test-wu-split-button]';
const PRIMARY = '[data-test-wu-split-button-primary]';
const TRIGGER = '[data-test-wu-split-button-trigger]';
const MENU = '[data-test-wu-dropdown-menu]';

const menu = () => document.querySelector<HTMLElement>(MENU);
const el = <T extends HTMLElement = HTMLButtonElement>(selector: string) => document.querySelector<T>(selector)!;

const item = (
  <div role="group" aria-label="More actions">
    <button type="button" className="wu-dropdown-item" role="menuitem" tabIndex={-1} data-test-item="">
      Item
    </button>
  </div>
);

// jsdom has no Popover API and no ResizeObserver.
beforeEach(() => {
  HTMLElement.prototype.showPopover = function showPopover() {};
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
  vi.unstubAllGlobals();
});

describe('SplitButton', () => {
  test('renders an attached group with a primary button and a caret-only trigger', () => {
    renderWithServices(<SplitButton label="Import" menu={item} />);

    expect(el(ROOT).className).toBe('wu-dropdown-wrap wu-btn-group');
    expect(el(PRIMARY).textContent).toBe('Import');
    expect(el(PRIMARY).className, 'default variant is subtle').toBe('wu-btn subtle');
    expect(document.querySelectorAll(`${ROOT} > .wu-btn`), 'both buttons are direct children of the group').toHaveLength(2);
    expect(el(TRIGGER).className, 'caret matches the primary variant').toBe('wu-btn caret subtle');
    expect(el(TRIGGER).textContent, 'caret-only button is empty so the kit draws the narrow caret').toBe('');
    expect(el(TRIGGER).getAttribute('aria-label')).toBe('More actions');
    expect(el(TRIGGER).getAttribute('aria-haspopup')).toBe('menu');
    expect(el(TRIGGER).getAttribute('aria-expanded')).toBe('false');
    expect(menu(), 'menu is closed').toBeNull();
  });

  test('children win over label', () => {
    renderWithServices(
      <SplitButton
        label="Import"
        menu={
          <div role="group" aria-label="More actions">
            <button type="button" className="wu-dropdown-item" role="menuitem" tabIndex={-1} data-test-node-item="">
              Item
            </button>
          </div>
        }
      >
        <b data-test-own="">Upload</b>
      </SplitButton>,
    );

    expect(el(PRIMARY).querySelector('[data-test-own]')).not.toBeNull();
    expect(el(PRIMARY).textContent).toBe('Upload');
    fireEvent.click(el(TRIGGER));
    expect(menu()!.querySelector('[data-test-node-item]'), 'a node menu renders as given').not.toBeNull();
  });

  test('the primary click runs the action and never opens the menu', () => {
    const onClick = vi.fn();
    renderWithServices(<SplitButton label="Import" onClick={onClick} menu={item} />);

    fireEvent.click(el(PRIMARY));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(menu(), 'menu stays closed').toBeNull();

    for (const key of ['Enter', ' ', 'Spacebar', 'ArrowDown', 'ArrowUp']) {
      fireEvent.keyDown(el(PRIMARY), { key });
      expect(menu(), `${key} on the primary does not open the menu`).toBeNull();
    }
    fireEvent.keyDown(el(PRIMARY), { key: 'Tab' });
    expect(menu()).toBeNull();
  });

  test('the caret opens the menu, yields close, and reflects the open state', () => {
    const onClick = vi.fn();
    const picked: string[] = [];
    renderWithServices(
      <>
        <SplitButton
          label="Import"
          variant="brand"
          menuLabel="Import and export"
          onClick={onClick}
          menu={(close) => (
            <div role="group" aria-label="Import and export">
              <button
                type="button"
                className="wu-dropdown-item"
                role="menuitem"
                tabIndex={-1}
                data-test-item=""
                onClick={() => {
                  picked.push('xlsx');
                  close();
                }}
              >
                Export XLSX
              </button>
            </div>
          )}
        />
        <LayerHost />
      </>,
    );

    expect(el(TRIGGER).getAttribute('aria-label')).toBe('Import and export');
    expect(el(TRIGGER).className).toBe('wu-btn caret brand');
    expect(el(PRIMARY).className).toBe('wu-btn brand');

    fireEvent.click(el(TRIGGER));
    const open = menu()!;
    expect(open, 'menu mounts on the caret click').not.toBeNull();
    expect(el(TRIGGER).getAttribute('aria-expanded')).toBe('true');
    expect(open.closest('.wu-layer'), 'menu is hosted on .wu-layer').not.toBeNull();
    expect(open.className).toBe('wu-dropdown');
    expect(open.getAttribute('data-wu-menu-block')).toBe('true');
    expect(open.querySelector('[data-test-item]')!.textContent).toBe('Export XLSX');

    fireEvent.click(open.querySelector('[data-test-item]')!);
    expect(picked).toEqual(['xlsx']);
    expect(menu(), 'close from the menu block closes the menu').toBeNull();
    expect(onClick, 'the primary action did not run').not.toHaveBeenCalled();
  });

  test('the menu opens end-aligned under the group', () => {
    const original = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect(this: HTMLElement) {
      const box = this.matches(ROOT) ? { left: 300, top: 100, width: 200, height: 40 } : { left: 0, top: 0, width: 120, height: 80 };
      return { ...box, right: box.left + box.width, bottom: box.top + box.height } as DOMRect;
    };
    renderWithServices(<SplitButton label="Import" menu={item} />);

    fireEvent.click(el(TRIGGER));
    expect(menu()!.style.left, 'end edges meet').toBe('380px');
    expect(menu()!.dataset.placement).toBe('bottom');
    HTMLElement.prototype.getBoundingClientRect = original;
  });

  test('keyboard opens the menu from the caret like the dropdown trigger', () => {
    renderWithServices(<SplitButton label="Import" menu={item} />);

    fireEvent.keyDown(el(TRIGGER), { key: 'ArrowDown' });
    expect(menu(), 'ArrowDown on the caret opens the menu').not.toBeNull();
  });

  test('no menu renders an empty menu block', () => {
    renderWithServices(<SplitButton label="Import" />);

    fireEvent.click(el(TRIGGER));
    expect(menu()!.getAttribute('data-wu-menu-block')).toBe('true');
    expect(menu()!.childElementCount).toBe(0);
  });

  test('disabled blocks both buttons', () => {
    const onClick = vi.fn();
    renderWithServices(<SplitButton label="Import" disabled onClick={onClick} menu={item} />);

    expect(el(PRIMARY).disabled).toBe(true);
    expect(el(TRIGGER).disabled).toBe(true);
    expect(el(ROOT)).not.toBeNull();
    fireEvent.click(el(PRIMARY));
    fireEvent.keyDown(el(ROOT), { key: 'ArrowDown' });
    expect(onClick).not.toHaveBeenCalled();
    expect(menu(), 'a disabled caret opens nothing').toBeNull();
  });

  test('primaryDisabled blocks the primary alone and leaves the menu usable', () => {
    renderWithServices(<SplitButton label="Import" primaryDisabled menu={item} />);

    expect(el(PRIMARY).disabled).toBe(true);
    expect(el(TRIGGER).disabled).toBe(false);
    fireEvent.click(el(TRIGGER));
    expect(menu(), 'the caret still opens the menu').not.toBeNull();
  });

  test('size, icon and attributes pass through', () => {
    renderWithServices(<SplitButton label="Import" size="sm" icon="upload-simple" className="extra" data-test-mine="" menu={item} />);

    expect(el(ROOT).classList.contains('extra')).toBe(true);
    expect(el(ROOT).classList.contains('wu-btn-group')).toBe(true);
    expect(document.querySelector('[data-test-mine]')).toBe(el(ROOT));
    expect(el(PRIMARY).classList.contains('sm')).toBe(true);
    expect(el(TRIGGER).className).toBe('wu-btn caret subtle sm');
    expect(el(PRIMARY).querySelector('[data-test-wu-button-icon] i.ph.ph-upload-simple')).not.toBeNull();
  });

  test('a ref reaches the wu-btn-group root', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithServices(<SplitButton label="Import" menu={item} ref={ref} />);

    expect(ref.current).toBe(el(ROOT));
  });

  test('sizes fold into sm and lg and unknown variants render no caret color', () => {
    const cases: Record<string, string> = { xs: 'wu-btn caret subtle sm', md: 'wu-btn caret subtle', xl: 'wu-btn caret subtle lg' };
    for (const [size, classes] of Object.entries(cases)) {
      const { unmount } = renderWithServices(<SplitButton label="Go" size={size} />);
      expect(el(TRIGGER).className, size).toBe(classes);
      unmount();
    }
    renderWithServices(<SplitButton label="Go" variant="primary" />);
    expect(el(TRIGGER).className).toBe('wu-btn caret');
    expect(el(PRIMARY).className).toBe('wu-btn');
  });
});
