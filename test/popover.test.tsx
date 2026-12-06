import { act, fireEvent, render, renderHook } from '@testing-library/react';
import { createRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { useAnchor } from '../src/components/-use-anchor';
import { ConfirmModal } from '../src/components/confirm-modal';
import { LayerHost } from '../src/components/layer-host';
import { Popover } from '../src/components/popover';
import { renderWithServices } from './helpers';

const PANEL = '[data-test-wu-popover-content]';
const panel = () => document.querySelector<HTMLElement>(PANEL);
const el = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const nextFrame = () => act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));

// jsdom lays nothing out: rectangles come from this table, by selector, first match wins.
type Box = { left: number; top: number; width: number; height: number };
let boxes: Array<[string, Box]> = [];
const VIEWPORT: Box = { left: 0, top: 0, width: 1024, height: 768 };
function toRect({ left, top, width, height }: Box): DOMRect {
  return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) } as DOMRect;
}

// jsdom has no Popover API and no ResizeObserver; these record what the component asks for.
let shown: HTMLElement[] = [];
// The jsdom UA sheet hides every [popover] that is not :popover-open, which also blocks focus.
let popoverSheet: HTMLStyleElement;
let resizeCallbacks: Array<() => void> = [];
const originalRect = HTMLElement.prototype.getBoundingClientRect;
const originalClientRects = HTMLElement.prototype.getClientRects;

beforeEach(() => {
  boxes = [];
  shown = [];
  popoverSheet = document.createElement('style');
  popoverSheet.textContent = '[popover] { display: block !important; }';
  document.head.append(popoverSheet);
  resizeCallbacks = [];
  HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect(this: HTMLElement) {
    const hit = boxes.find(([selector]) => this.matches(selector));
    return toRect(hit ? hit[1] : VIEWPORT);
  };
  // Every element counts as rendered for the tab order.
  HTMLElement.prototype.getClientRects = function getClientRects() {
    return [toRect(VIEWPORT)] as unknown as DOMRectList;
  };
  HTMLElement.prototype.showPopover = function showPopover(this: HTMLElement) {
    shown.push(this);
  };
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resizeCallbacks.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  popoverSheet.remove();
  HTMLElement.prototype.getBoundingClientRect = originalRect;
  HTMLElement.prototype.getClientRects = originalClientRects;
  delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
  vi.unstubAllGlobals();
});

const openButton = (toggle: () => void) => (
  <button type="button" data-test-open="" onClick={toggle}>
    Open
  </button>
);

describe('Popover', () => {
  test('renders the CSS kit popover parts on the layer', () => {
    renderWithServices(
      <>
        <Popover title="Confirm" trigger={openButton} body="Body text" footer={<button type="button">OK</button>} />
        <LayerHost />
      </>,
    );

    expect(panel(), 'nothing mounts while closed').toBeNull();
    fireEvent.click(el('[data-test-open]'));

    const content = panel()!;
    expect(content.className).toBe('wu-popover');
    expect(content.getAttribute('role')).toBe('dialog');
    expect(content.parentElement, 'hosted on the layer').toBe(el('[data-test-wu-layer]'));
    expect(content.getAttribute('popover')).toBe('manual');
    expect(shown, 'shown so kit open styles apply').toEqual([content]);
    expect(content.getAttribute('tabindex')).toBe('-1');
    const title = content.querySelector('[data-test-wu-popover-title]')!;
    expect(title.tagName).toBe('H3');
    expect(title.className).toBe('wu-popover-title');
    expect(title.textContent).toBe('Confirm');
    expect(content.querySelector('[data-test-wu-popover-body]')!.textContent).toBe('Body text');
    expect(content.querySelector('[data-test-wu-popover-footer]')!.className).toBe('wu-popover-actions');
    expect(content.getAttribute('aria-labelledby')).toBe(title.id);
  });

  test('without a title or footer the panel has no heading, no label and no action row', () => {
    renderWithServices(<Popover trigger={openButton} body={<p data-test-own="">Mine</p>} />);
    fireEvent.click(el('[data-test-open]'));

    expect(panel()!.querySelector('[data-test-wu-popover-title]')).toBeNull();
    expect(panel()!.hasAttribute('aria-labelledby')).toBe(false);
    expect(panel()!.querySelector('[data-test-wu-popover-footer]')).toBeNull();
    expect(panel()!.querySelector('[data-test-wu-popover-body] [data-test-own]')).not.toBeNull();
  });

  test('a node trigger renders as given, and attributes land on the wrapper', () => {
    renderWithServices(<Popover trigger={<span data-test-node="">Hi</span>} className="extra" data-test-mine="" />);

    const root = el('[data-test-wu-popover]');
    expect(root.className).toBe('relative inline-block extra');
    expect(root.hasAttribute('data-test-mine')).toBe(true);
    expect(root.querySelector('[data-test-node]')).not.toBeNull();
  });

  test('a ref reaches the wrapper, and the panel still opens against it', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithServices(<Popover trigger={openButton} body="Hi" ref={ref} />);
    expect(ref.current).toBe(el('[data-test-wu-popover]'));

    fireEvent.click(el('[data-test-open]'));
    expect(document.querySelector(PANEL)).not.toBeNull();
  });

  test('placement and align position the panel against the trigger', () => {
    boxes = [
      ['[data-test-wu-popover]', { left: 100, top: 100, width: 80, height: 30 }],
      [PANEL, { left: 0, top: 0, width: 120, height: 60 }],
    ];
    const { unmount } = renderWithServices(<Popover placement="end" trigger={openButton} body="Beside" />);
    fireEvent.click(el('[data-test-open]'));

    expect(panel()!.dataset.placement, 'end resolves to the right in LTR').toBe('right');
    expect(panel()!.style.left, 'after the trigger plus the 8px gap').toBe('188px');
    expect(panel()!.style.top, 'vertically centered').toBe('85px');
    expect(panel()!.style.position).toBe('fixed');
    expect(panel()!.getAttribute('dir')).toBe('ltr');
    expect(panel()!.style.getPropertyValue('--wu-anchor--ArrowX')).toBe('-48px');
    expect(panel()!.style.getPropertyValue('--wu-anchor--ArrowY')).toBe('30px');
    unmount();

    boxes = [
      ['[data-test-wu-popover]', { left: 400, top: 100, width: 200, height: 30 }],
      [PANEL, { left: 0, top: 0, width: 120, height: 60 }],
    ];
    renderWithServices(<Popover placement="bottom" align="end" trigger={openButton} body="End" />);
    fireEvent.click(el('[data-test-open]'));

    expect(panel()!.dataset.placement).toBe('bottom');
    expect(panel()!.style.left, 'end edges meet').toBe('480px');
    expect(panel()!.style.top).toBe('138px');
  });

  test('unknown placement renders bottom, other align values center, and start is the left side', () => {
    boxes = [
      ['[data-test-wu-popover]', { left: 400, top: 100, width: 200, height: 30 }],
      [PANEL, { left: 0, top: 0, width: 120, height: 60 }],
    ];
    const { unmount } = renderWithServices(<Popover placement="sideways" align="middle" trigger={openButton} body="x" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement).toBe('bottom');
    expect(panel()!.style.left, 'centered under the trigger').toBe('440px');
    unmount();

    renderWithServices(<Popover placement="start" trigger={openButton} body="x" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement).toBe('left');
    expect(panel()!.style.left).toBe('272px');
  });

  test('top flips below without room above, and bottom flips above without room below', () => {
    boxes = [
      ['[data-test-wu-popover]', { left: 400, top: 20, width: 200, height: 30 }],
      [PANEL, { left: 0, top: 0, width: 120, height: 60 }],
    ];
    const { unmount } = renderWithServices(<Popover placement="top" trigger={openButton} body="x" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement).toBe('bottom');
    unmount();

    boxes[0] = ['[data-test-wu-popover]', { left: 400, top: 720, width: 200, height: 30 }];
    renderWithServices(<Popover trigger={openButton} body="x" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement).toBe('top');
    expect(panel()!.style.top).toBe('652px');
  });

  test('a side without room flips to the other side', () => {
    boxes = [
      ['[data-test-wu-popover]', { left: 900, top: 100, width: 100, height: 30 }],
      [PANEL, { left: 0, top: 0, width: 120, height: 60 }],
    ];
    const { unmount } = renderWithServices(<Popover placement="end" trigger={openButton} body="x" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement).toBe('left');
    unmount();

    boxes[0] = ['[data-test-wu-popover]', { left: 20, top: 100, width: 100, height: 30 }];
    renderWithServices(<Popover placement="start" trigger={openButton} body="x" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement).toBe('right');
  });

  test('start with no room on either side moves below and never covers the trigger', () => {
    boxes = [
      ['[data-test-wu-popover]', { left: 120, top: 100, width: 784, height: 30 }],
      [PANEL, { left: 0, top: 0, width: 200, height: 60 }],
    ];
    renderWithServices(<Popover placement="start" trigger={openButton} body="Beside" />);
    fireEvent.click(el('[data-test-open]'));

    expect(panel()!.dataset.placement, 'neither inline side fits, so it goes below').toBe('bottom');
    expect(parseFloat(panel()!.style.top), 'the panel does not cover the trigger').toBeGreaterThanOrEqual(130);
  });

  test('end with no room on either side or below goes above, and with no room anywhere takes the larger space', () => {
    boxes = [
      ['[data-test-wu-popover]', { left: 120, top: 708, width: 784, height: 40 }],
      [PANEL, { left: 0, top: 0, width: 200, height: 60 }],
    ];
    const { unmount } = renderWithServices(<Popover placement="end" trigger={openButton} body="Beside" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement, 'no room below, so it goes above').toBe('top');
    expect(parseFloat(panel()!.style.top) + 60, 'the panel does not cover the trigger').toBeLessThanOrEqual(708);
    unmount();

    boxes = [
      ['[data-test-wu-popover]', { left: 120, top: 120, width: 784, height: 548 }],
      [PANEL, { left: 0, top: 0, width: 200, height: 200 }],
    ];
    const second = renderWithServices(<Popover placement="end" trigger={openButton} body="Beside" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement, 'nothing fits, so it takes the larger space, above').toBe('top');
    second.unmount();

    boxes = [
      ['[data-test-wu-popover]', { left: 120, top: 50, width: 784, height: 548 }],
      [PANEL, { left: 0, top: 0, width: 200, height: 200 }],
    ];
    renderWithServices(<Popover placement="end" trigger={openButton} body="Beside" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement, 'more room below, so below').toBe('bottom');
  });

  test('in right to left start is the right side and end alignment meets the left edge', () => {
    boxes = [
      ['[data-test-wu-popover]', { left: 400, top: 100, width: 200, height: 30 }],
      [PANEL, { left: 0, top: 0, width: 120, height: 60 }],
    ];
    const { unmount } = renderWithServices(<Popover placement="start" style={{ direction: 'rtl' }} trigger={openButton} body="x" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement).toBe('right');
    expect(panel()!.getAttribute('dir')).toBe('rtl');
    unmount();

    renderWithServices(<Popover placement="end" align="end" style={{ direction: 'rtl' }} trigger={openButton} body="x" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.dataset.placement).toBe('left');
  });

  test('controlled open asks onToggle to open and reports onClose', () => {
    const onToggle = vi.fn();
    const onClose = vi.fn();
    const { rerender } = renderWithServices(<Popover title="Actions" open={false} onToggle={onToggle} onClose={onClose} trigger={openButton} body="Body" />);

    fireEvent.click(el('[data-test-open]'));
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(panel(), 'the caller owns the state').toBeNull();

    rerender(<Popover title="Actions" open onToggle={onToggle} onClose={onClose} trigger={openButton} body="Body" />);
    expect(panel()).not.toBeNull();

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    act(() => {
      panel()!.dispatchEvent(event);
    });
    expect(onClose, 'Escape reports the close').toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented, 'no dialog cancel follows').toBe(true);
    expect(panel(), 'still open until the caller closes it').not.toBeNull();
  });

  test('controlled open without onToggle does nothing on the trigger', () => {
    renderWithServices(<Popover open={false} trigger={openButton} body="Body" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()).toBeNull();
  });

  test('clicking the trigger again closes it', () => {
    const onClose = vi.fn();
    renderWithServices(<Popover onClose={onClose} trigger={openButton} body="Body" />);

    fireEvent.click(el('[data-test-open]'));
    expect(panel(), 'open').not.toBeNull();

    fireEvent.click(el('[data-test-open]'));
    expect(panel(), 'the second click closed it').toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('the trigger function receives the open state', () => {
    renderWithServices(
      <Popover
        trigger={(toggle, isOpen) => (
          <button type="button" data-test-open="" aria-expanded={isOpen ? 'true' : 'false'} onClick={toggle}>
            Open
          </button>
        )}
        body="Body"
      />,
    );
    expect(el('[data-test-open]').getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(el('[data-test-open]'));
    expect(el('[data-test-open]').getAttribute('aria-expanded')).toBe('true');
  });

  test('a click outside closes it, a click inside the panel does not', () => {
    renderWithServices(
      <>
        <Popover
          trigger={openButton}
          body={
            <button type="button" data-test-inside="">
              Inside
            </button>
          }
        />
        <button type="button" data-test-outside="">
          Outside
        </button>
      </>,
    );

    fireEvent.click(el('[data-test-outside]'));
    fireEvent.click(el('[data-test-open]'));
    fireEvent.click(el('[data-test-inside]'));
    expect(panel(), 'a click inside keeps it open').not.toBeNull();

    fireEvent.click(el('[data-test-outside]'));
    expect(panel(), 'a click outside closed it').toBeNull();
  });

  test('closing from inside the panel returns focus to the trigger', () => {
    renderWithServices(
      <Popover
        trigger={openButton}
        body={
          <button type="button" data-test-inside="">
            Inside
          </button>
        }
      />,
    );

    fireEvent.click(el('[data-test-open]'));
    const inside = el('[data-test-inside]');
    inside.focus();
    fireEvent.keyDown(inside, { key: 'Escape' });

    expect(panel()).toBeNull();
    expect(document.activeElement, 'focus is back on the trigger').toBe(el('[data-test-open]'));
  });

  test('Escape on the trigger closes it, and keys while closed do nothing', () => {
    const onClose = vi.fn();
    renderWithServices(<Popover onClose={onClose} trigger={openButton} body="Body" />);

    fireEvent.keyDown(el('[data-test-open]'), { key: 'Escape' });
    fireEvent.keyDown(el('[data-test-open]'), { key: 'Tab' });
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(el('[data-test-open]'));
    el('[data-test-open]').focus();
    fireEvent.keyDown(el('[data-test-open]'), { key: 'Escape' });
    expect(panel()).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement, 'focus stays on the trigger').toBe(el('[data-test-open]'));
  });

  test('Tab from the trigger enters the panel and leaves it after the trigger', () => {
    renderWithServices(
      <>
        <Popover
          trigger={openButton}
          body={
            <button type="button" data-test-inside="">
              Inside
            </button>
          }
        />
        <button type="button" data-test-after="">
          After
        </button>
      </>,
    );

    const trigger = el('[data-test-open]');
    trigger.focus();
    fireEvent.click(trigger);
    expect(document.activeElement, 'opening leaves focus on the trigger').toBe(trigger);

    fireEvent.keyDown(trigger, { key: 'Tab' });
    const inside = el('[data-test-inside]');
    expect(document.activeElement, 'Tab moved focus into the panel').toBe(inside);
    expect(panel(), 'the panel stays open').not.toBeNull();

    fireEvent.keyDown(inside, { key: 'Tab', shiftKey: true });
    expect(document.activeElement, 'Shift+Tab returns to the trigger').toBe(trigger);

    fireEvent.keyDown(trigger, { key: 'Tab', shiftKey: true });
    expect(document.activeElement, 'Shift+Tab from the trigger is left to the browser').toBe(trigger);

    fireEvent.keyDown(trigger, { key: 'Tab' });
    fireEvent.keyDown(inside, { key: 'Tab' });
    expect(document.activeElement, 'Tab past the panel moves to the control after the trigger').toBe(el('[data-test-after]'));
  });

  test('Tab inside a panel with several controls is left to the browser until the edges', () => {
    renderWithServices(
      <Popover
        trigger={openButton}
        body={
          <>
            <button type="button" data-test-first="">
              First
            </button>
            <button type="button" data-test-second="">
              Second
            </button>
          </>
        }
      />,
    );
    fireEvent.click(el('[data-test-open]'));
    const first = el('[data-test-first]');
    first.focus();

    const forward = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    act(() => {
      first.dispatchEvent(forward);
    });
    expect(forward.defaultPrevented, 'not the last control').toBe(false);
    expect(document.activeElement).toBe(first);

    const second = el('[data-test-second]');
    second.focus();
    const back = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true });
    act(() => {
      second.dispatchEvent(back);
    });
    expect(back.defaultPrevented, 'not the first control').toBe(false);
  });

  test('Tab focuses a panel without controls, and Escape returns focus to the trigger', () => {
    renderWithServices(<Popover trigger={openButton} body="Read only text" />);

    const trigger = el('[data-test-open]');
    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: 'Tab' });
    const content = panel()!;
    expect(document.activeElement, 'the panel itself took focus').toBe(content);

    fireEvent.keyDown(content, { key: 'Escape' });
    expect(panel()).toBeNull();
    expect(document.activeElement, 'focus is back on the trigger').toBe(trigger);
  });

  test('inside an open dialog the panel renders in the dialog layer', () => {
    renderWithServices(
      <>
        <LayerHost />
        <ConfirmModal open title="Edit">
          <Popover trigger={openButton} body="In the dialog" />
        </ConfirmModal>
      </>,
    );

    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.parentElement!.parentElement!.tagName).toBe('DIALOG');
  });

  test('it closes once the trigger scrolls out of its clipping ancestor', async () => {
    boxes = [
      ['[data-test-scroller]', { left: 0, top: 0, width: 300, height: 100 }],
      ['[data-test-wu-popover]', { left: 0, top: 10, width: 80, height: 30 }],
      [PANEL, { left: 0, top: 0, width: 120, height: 60 }],
    ];
    const onClose = vi.fn();
    renderWithServices(
      <div data-test-scroller="" style={{ height: 100, overflow: 'auto' }}>
        <div style={{ overflow: 'visible' }}>
          <Popover onClose={onClose} trigger={openButton} body="Body" />
        </div>
      </div>,
    );

    fireEvent.click(el('[data-test-open]'));
    await nextFrame();

    window.dispatchEvent(new Event('resize'));
    await nextFrame();
    expect(panel(), 'still in view, so it is only repositioned').not.toBeNull();

    boxes[1] = ['[data-test-wu-popover]', { left: 0, top: 400, width: 80, height: 30 }];
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
    await nextFrame();

    expect(panel(), 'the anchor dismissed it').toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('a scroll frame still pending when it closes is dropped', async () => {
    const onClose = vi.fn();
    renderWithServices(<Popover onClose={onClose} trigger={openButton} body="Body" />);

    fireEvent.click(el('[data-test-open]'));
    await nextFrame();
    window.dispatchEvent(new Event('resize'));
    fireEvent.keyDown(panel()!, { key: 'Escape' });
    await nextFrame();

    expect(onClose, 'only Escape closed it; no late dismiss followed').toHaveBeenCalledTimes(1);
  });

  test('closing before the first frame drops the pending listener setup', async () => {
    const add = vi.spyOn(window, 'addEventListener');
    renderWithServices(<Popover trigger={openButton} body="Body" />);
    fireEvent.click(el('[data-test-open]'));
    fireEvent.click(el('[data-test-open]'));
    await nextFrame();

    expect(add.mock.calls.some(([type]) => type === 'scroll')).toBe(false);
    add.mockRestore();
  });

  test('a resize of the panel repositions it once per frame', async () => {
    boxes = [
      ['[data-test-wu-popover]', { left: 100, top: 100, width: 80, height: 30 }],
      [PANEL, { left: 0, top: 0, width: 120, height: 60 }],
    ];
    renderWithServices(<Popover trigger={openButton} body="Body" />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.style.top).toBe('138px');

    boxes[1] = [PANEL, { left: 0, top: 0, width: 120, height: 700 }];
    const callback = resizeCallbacks[resizeCallbacks.length - 1]!;
    callback();
    callback();
    await nextFrame();

    expect(panel()!.style.top, 'clamped into the viewport after the resize').toBe('60px');
  });

  test('works with the provider fallback layer and unmounts cleanly while open', () => {
    function App() {
      const [show, setShow] = useState(true);
      return (
        <>
          <button type="button" data-test-hide="" onClick={() => setShow(false)}>
            Hide
          </button>
          {show && <Popover trigger={openButton} body="Body" />}
        </>
      );
    }
    renderWithServices(<App />);
    fireEvent.click(el('[data-test-open]'));
    expect(panel()!.parentElement!.parentElement).toBe(document.body);

    fireEvent.click(el('[data-test-hide]'));
    expect(panel()).toBeNull();
  });

  test('it needs a WovenProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Popover trigger={openButton} />)).toThrow(/WovenProvider/);
  });
});

// The private hook that places Popover and Dropdown panels, driven on bare elements.
describe('useAnchor', () => {
  const place = () => {
    const element = document.createElement('div');
    const trigger = document.createElement('button');
    document.body.append(element, trigger);
    return { element, trigger };
  };

  test('without an element, or with a detached trigger, it positions nothing', () => {
    renderHook(() => useAnchor({ current: null }, null, {}));
    const element = document.createElement('div');
    document.body.append(element);
    renderHook(() => useAnchor({ current: element }, document.createElement('button'), {}));
    expect(element.style.position).toBe('');
    element.remove();
  });

  test('a trigger removed from the document dismisses on the next scroll', async () => {
    const { element, trigger } = place();
    const onDismiss = vi.fn();
    renderHook(() => useAnchor({ current: element }, trigger, { onDismiss }));
    await nextFrame();

    trigger.remove();
    window.dispatchEvent(new Event('scroll'));
    await nextFrame();
    expect(onDismiss).toHaveBeenCalledTimes(1);
    element.remove();
  });

  test('a resize frame still pending on unmount is canceled', () => {
    const { element, trigger } = place();
    const { unmount } = renderHook(() => useAnchor({ current: element }, trigger, {}));
    const cancel = vi.spyOn(window, 'cancelAnimationFrame');
    resizeCallbacks[resizeCallbacks.length - 1]!();
    unmount();

    expect(cancel, 'the listener setup frame and the resize frame').toHaveBeenCalledTimes(2);
    cancel.mockRestore();
    element.remove();
    trigger.remove();
  });
});
