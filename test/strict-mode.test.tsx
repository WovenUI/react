import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { StrictMode, useEffect, useState, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Accordion } from '../src/components/accordion';
import { Autocomplete } from '../src/components/autocomplete';
import { ConfirmModal } from '../src/components/confirm-modal';
import { DataTable } from '../src/components/data-table';
import { DialogHost } from '../src/components/dialog-host';
import { Drawer } from '../src/components/drawer';
import { Dropdown } from '../src/components/dropdown';
import { Field } from '../src/components/field';
import { LayerHost } from '../src/components/layer-host';
import { Modal } from '../src/components/modal';
import { Popover } from '../src/components/popover';
import { Segmented } from '../src/components/segmented';
import { Sidebar } from '../src/components/sidebar';
import { SplitButton } from '../src/components/split-button';
import { Tabs } from '../src/components/tabs';
import { ToastRegion } from '../src/components/toast-region';
import { TooltipHost } from '../src/components/tooltip-host';
import { WovenProvider } from '../src/components/woven-provider';
import type { WovenServices } from '../src/services/-context';
import { useDialogs } from '../src/services/dialogs';
import { useNotifications } from '../src/services/notifications';
import { stubVisibility } from './helpers';

// StrictMode mounts every effect, runs its cleanup, and mounts it again, as React does in development.
function renderStrict(ui: ReactNode) {
  const services = {} as Pick<WovenServices, 'dialogs' | 'notifications'>;
  function Probe() {
    services.dialogs = useDialogs();
    services.notifications = useNotifications();
    return null;
  }
  const result = render(
    <StrictMode>
      <WovenProvider hosts={false}>
        <Probe />
        {ui}
        <LayerHost />
      </WovenProvider>
    </StrictMode>,
  );
  return { ...result, services };
}

const el = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const dialog = () => document.querySelector<HTMLDialogElement>('dialog');
const ticks = () =>
  act(async () => {
    for (let i = 0; i < 4; i++) await new Promise((resolve) => setTimeout(resolve, 0));
  });
const escape = (target: HTMLDialogElement) => fireEvent(target, new Event('cancel', { cancelable: true }));

// A browser queues the `close` event of dialog.close() as a task; the setup shim fires none.
const shimClose = HTMLDialogElement.prototype.close;
let popoverSheet: HTMLStyleElement;
let restoreVisibility: () => void;

beforeEach(() => {
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.open) return;
    this.removeAttribute('open');
    setTimeout(() => this.dispatchEvent(new Event('close')), 0);
  };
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
  restoreVisibility = stubVisibility();
});

afterEach(() => {
  HTMLDialogElement.prototype.close = shimClose;
  popoverSheet.remove();
  delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
  delete (Element.prototype as Partial<Element>).scrollIntoView;
  vi.unstubAllGlobals();
  restoreVisibility();
});

function Opener({ render: renderDialog, initial = false }: { render: (open: boolean, close: () => void) => ReactNode; initial?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <>
      <button type="button" data-test-open="" onClick={() => setOpen(true)}>
        Open
      </button>
      {renderDialog(open, () => setOpen(false))}
    </>
  );
}

async function openFromTrigger() {
  const trigger = el<HTMLButtonElement>('[data-test-open]');
  trigger.focus();
  fireEvent.click(trigger);
  await ticks();
  return trigger;
}

describe('StrictMode', () => {
  describe('dialogs', () => {
    test('Modal opens, stays open, closes on Escape and returns focus', async () => {
      renderStrict(<Opener render={(open, close) => <Modal open={open} title="Edit" onClose={close} />} />);

      const trigger = await openFromTrigger();
      expect(dialog()?.open, 'still open after the StrictMode remount').toBe(true);
      expect(dialog()!.contains(document.activeElement), 'focus moved into the dialog').toBe(true);

      escape(dialog()!);
      await ticks();
      expect(dialog()).toBeNull();
      expect(document.activeElement, 'focus returns to the trigger').toBe(trigger);
      expect(document.body.style.overflow, 'scroll lock released').toBe('');
    });

    test('Modal rendered open on mount stays open', async () => {
      renderStrict(<Opener initial render={(open, close) => <Modal open={open} title="Edit" onClose={close} />} />);
      await ticks();

      expect(dialog()?.open).toBe(true);
      escape(dialog()!);
      await ticks();
      expect(dialog()).toBeNull();
    });

    test('ConfirmModal opens, stays open, closes on Escape and returns focus', async () => {
      renderStrict(<Opener render={(open, close) => <ConfirmModal open={open} title="Delete?" onClose={close} />} />);

      const trigger = await openFromTrigger();
      expect(dialog()?.open).toBe(true);

      escape(dialog()!);
      await ticks();
      expect(dialog()).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });

    test('Drawer opens, stays open, closes on Escape and returns focus', async () => {
      renderStrict(<Opener render={(open, close) => <Drawer open={open} title="Edit" onClose={close} />} />);

      const trigger = await openFromTrigger();
      expect(dialog()?.open).toBe(true);

      escape(dialog()!);
      await ticks();
      expect(dialog()).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });

    test('Drawer rendered open on mount stays open', async () => {
      const onClose = vi.fn();
      renderStrict(<Drawer open title="Edit" onClose={onClose} />);
      await ticks();

      expect(dialog()?.open).toBe(true);
      expect(onClose).not.toHaveBeenCalled();
    });

    test('the dialogs service opens, resolves on Escape and returns focus', async () => {
      const { services } = renderStrict(
        <>
          <button type="button" data-test-open="">
            Ask
          </button>
          <DialogHost />
        </>,
      );
      const trigger = el<HTMLButtonElement>('[data-test-open]');
      trigger.focus();

      let result: Promise<boolean>;
      act(() => {
        result = services.dialogs.confirm({ title: 'Delete vendor' });
      });
      await ticks();
      expect(dialog()?.open).toBe(true);

      escape(dialog()!);
      await ticks();
      await expect(result!).resolves.toBe(false);
      expect(dialog()).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });

    test('the dismissible Sidebar opens as a drawer and asks to close on Escape', async () => {
      const original = Object.getOwnPropertyDescriptor(window, 'matchMedia');
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: (query: string) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }),
      });
      try {
        const onDismiss = vi.fn();
        renderStrict(<Sidebar dismissible open onDismiss={onDismiss} />);
        await ticks();

        const drawer = el<HTMLDialogElement>('[data-test-wu-sidebar-drawer]');
        expect(drawer.open).toBe(true);
        expect(onDismiss).not.toHaveBeenCalled();
        escape(drawer);
        expect(onDismiss).toHaveBeenCalledTimes(1);
      } finally {
        if (original) Object.defineProperty(window, 'matchMedia', original);
        else delete (window as Partial<Window>).matchMedia;
      }
    });
  });

  describe('overlays', () => {
    const menu = () => document.querySelector('[data-test-wu-dropdown-menu]');

    test('Dropdown opens on the layer and closes on Escape', () => {
      renderStrict(
        <Dropdown
          options={[
            { value: 'a', label: 'Alpha' },
            { value: 'b', label: 'Beta' },
          ]}
          placeholder="Pick"
        />,
      );

      fireEvent.click(el('[data-test-wu-dropdown-trigger]'));
      expect(menu()?.closest('.wu-layer')).toBe(el('[data-test-wu-layer]'));
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(menu()).toBeNull();
    });

    test('Popover opens on the layer and closes on a click outside', () => {
      renderStrict(
        <Popover
          title="Confirm"
          body="Body"
          trigger={(toggle) => (
            <button type="button" data-test-open="" onClick={toggle}>
              Open
            </button>
          )}
        />,
      );

      fireEvent.click(el('[data-test-open]'));
      expect(el('[data-test-wu-popover-content]').parentElement).toBe(el('[data-test-wu-layer]'));
      fireEvent.click(document.body);
      expect(document.querySelector('[data-test-wu-popover-content]')).toBeNull();
    });

    test('SplitButton opens its menu and closes on Escape', () => {
      renderStrict(
        <SplitButton
          label="Import"
          menu={
            <div role="group" aria-label="More actions">
              <button type="button" className="wu-dropdown-item" role="menuitem" tabIndex={-1}>
                Item
              </button>
            </div>
          }
        />,
      );

      fireEvent.click(el('[data-test-wu-split-button-trigger]'));
      expect(menu()).not.toBeNull();
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(menu()).toBeNull();
    });

    test('Autocomplete opens on focus and closes on Escape', async () => {
      renderStrict(
        <Autocomplete
          options={[
            { id: '1', name: 'Bay Tower' },
            { id: '2', name: 'Marina Gate' },
          ]}
        />,
      );

      act(() => el('[data-test-wu-dropdown-filter]').focus());
      await ticks();
      expect(menu()?.querySelectorAll('[data-test-wu-dropdown-item]')).toHaveLength(2);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(menu()).toBeNull();
    });
  });

  describe('switches', () => {
    test('Tabs switch on click', () => {
      renderStrict(
        <Tabs
          tabs={[
            { id: 'all', label: 'All' },
            { id: 'open', label: 'Open' },
          ]}
        />,
      );

      fireEvent.click(el('[data-test-wu-tabs-trigger="open"]'));
      expect(el('[data-test-wu-tabs-trigger="open"]').getAttribute('aria-selected')).toBe('true');
      expect(el('[data-test-wu-tabs-trigger="all"]').getAttribute('aria-selected')).toBe('false');
    });

    test('Accordion opens one item and closes the other', async () => {
      renderStrict(
        <Accordion
          items={[
            { id: 'a', title: 'Alpha', content: 'Alpha body' },
            { id: 'b', title: 'Beta', content: 'Beta body' },
          ]}
          defaultExpanded="a"
        />,
      );
      const item = (id: string) => el<HTMLDetailsElement>(`[data-test-wu-accordion-item="${id}"]`);

      fireEvent.click(el(`[data-test-wu-accordion-trigger="b"]`));
      await waitFor(() => expect(item('b').open).toBe(true));
      await ticks();
      expect(item('a').open).toBe(false);
    });

    test('Segmented switches the checked option', () => {
      renderStrict(
        <Segmented
          options={[
            { id: 'day', label: 'Day' },
            { id: 'week', label: 'Week' },
          ]}
        />,
      );
      const input = (id: string) => el<HTMLInputElement>(`[data-test-wu-segmented-item="${id}"] .wu-segmented-input`);

      expect(input('day').checked).toBe(true);
      fireEvent.click(input('week'));
      expect(input('week').checked).toBe(true);
      expect(input('day').checked).toBe(false);
    });
  });

  describe('hosts and services', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    test('the tooltip host shows a tooltip and Escape hides it', () => {
      vi.useFakeTimers();
      renderStrict(
        <>
          <button type="button" data-tooltip="Hint" data-test-hint="">
            ?
          </button>
          <TooltipHost />
        </>,
      );

      fireEvent.mouseOver(el('[data-test-hint]'));
      act(() => {
        vi.advanceTimersByTime(120);
      });
      expect(el('.wu-tooltip').firstChild!.textContent).toBe('Hint');
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(document.querySelector('.wu-tooltip')).toBeNull();
    });

    test('toasts appear and expire, including one added by a mount effect', () => {
      vi.useFakeTimers();
      function SavedNotice() {
        const notifications = useNotifications();
        useEffect(() => {
          notifications.success('Saved', 1000);
        }, [notifications]);
        return null;
      }
      const { services } = renderStrict(
        <>
          <SavedNotice />
          <ToastRegion />
        </>,
      );
      act(() => {
        services.notifications.info('Later', 1000);
      });

      expect(document.querySelectorAll('[data-test-toast]').length).toBeGreaterThan(0);
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(document.querySelectorAll('[data-test-toast]'), 'every toast expired').toHaveLength(0);
    });
  });

  describe('data and forms', () => {
    test('DataTable sorts and edits a cell', async () => {
      const onCellEdit = vi.fn();
      renderStrict(
        <DataTable
          columns={[{ name: 'Name', valuePath: 'name', editable: 'text' }]}
          rows={[
            { id: '1', name: 'Beta' },
            { id: '2', name: 'Alpha' },
          ]}
          sortable
          onCellEdit={onCellEdit}
        />,
      );
      const rowIds = () => [...document.querySelectorAll('tbody tr')].map((tr) => tr.getAttribute('data-test-wu-data-table-row'));

      fireEvent.click(el('[data-test-wu-data-table-sort="name"]'));
      expect(rowIds()).toEqual(['2', '1']);

      fireEvent.doubleClick(el('[data-test-wu-data-table-row="1"] td:nth-child(1) .data-table__cell'));
      await ticks();
      const input = el<HTMLInputElement>('[data-test-wu-data-table-editor] input');
      expect(document.activeElement, 'the editor takes focus').toBe(input);
      fireEvent.input(input, { target: { value: 'Gamma' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onCellEdit.mock.calls.map(([row, key, value]) => [row.id, key, value])).toEqual([['1', 'name', 'Gamma']]);
    });

    test('Field wires the label, required state and hint onto the control', () => {
      renderStrict(
        <Field label="Bank name" hint="As on the statement" required>
          <input type="text" />
        </Field>,
      );
      const input = el<HTMLInputElement>('input');

      expect(input.id).not.toBe('');
      expect(el('.wu-field-label').getAttribute('for')).toBe(input.id);
      expect(input.getAttribute('aria-required')).toBe('true');
      expect(input.getAttribute('aria-describedby')).toBe(el('[data-test-wu-field-hint]').id);
    });
  });
});
