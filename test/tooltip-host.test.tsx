import { act, fireEvent } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { tooltipFit } from '../src/components/-tooltip-fit';
import { ConfirmModal } from '../src/components/confirm-modal';
import { LayerHost } from '../src/components/layer-host';
import { TooltipHost } from '../src/components/tooltip-host';
import { TOOLTIP_ID } from '../src/services/tooltip';
import { renderWithServices } from './helpers';

// jsdom: 1024 x 768 and no layout, so every rectangle is set by hand.
type Box = { left: number; top: number; width?: number; height?: number };
function rectOf({ left, top, width = 40, height = 20 }: Box): DOMRect {
  return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) } as DOMRect;
}
function setRect(element: Element, box: Box) {
  element.getBoundingClientRect = () => rectOf(box);
}

function placeTrigger(box: Box, hint = 'Short hint', placement?: string) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '?';
  button.dataset.tooltip = hint;
  if (placement) button.dataset.tooltipPosition = placement;
  setRect(button, box);
  document.body.append(button);
  return button;
}

const tooltip = () => document.querySelector<HTMLElement>('.wu-tooltip');

function show(trigger: Element) {
  fireEvent.mouseOver(trigger);
  act(() => {
    vi.advanceTimersByTime(120);
  });
  return tooltip();
}

function leave(trigger: Element) {
  fireEvent.mouseOut(trigger, { relatedTarget: document.body });
}

const MIDDLE = { left: 400, top: 300 };

describe('TooltipHost', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    document.querySelectorAll('body > button, body > dialog').forEach((el) => el.remove());
  });

  test('the trigger points at the tooltip, and Escape dismisses it', () => {
    renderWithServices(<TooltipHost />);
    const trigger = placeTrigger(MIDDLE);

    const shown = show(trigger)!;
    expect(shown.id).toBe(TOOLTIP_ID);
    expect(shown.getAttribute('role')).toBe('tooltip');
    expect(shown.hasAttribute('data-test-wu-tooltip')).toBe(true);
    expect(shown.firstChild!.textContent).toBe('Short hint');
    expect(shown.querySelector('.wu-tooltip-arrow')!.getAttribute('aria-hidden')).toBe('true');
    expect(trigger.getAttribute('aria-describedby')).toBe(shown.id);

    expect(fireEvent.keyDown(document, { key: 'Enter' })).toBe(true);
    expect(tooltip()).not.toBeNull();
    expect(fireEvent.keyDown(document, { key: 'Escape' }), 'Escape is canceled while one shows').toBe(false);
    expect(tooltip()).toBeNull();
    expect(trigger.hasAttribute('aria-describedby'), 'the describedby it wrote is removed').toBe(false);
    expect(fireEvent.keyDown(document, { key: 'Escape' }), 'with none showing Escape passes').toBe(true);
  });

  test('an existing aria-describedby is kept', () => {
    renderWithServices(<TooltipHost />);
    const trigger = placeTrigger(MIDDLE);
    trigger.setAttribute('aria-describedby', 'mine');

    show(trigger);
    leave(trigger);

    expect(trigger.getAttribute('aria-describedby')).toBe('mine');
  });

  test('it renders into the body layer, or the layer of the open dialog holding the trigger', () => {
    renderWithServices(
      <>
        <LayerHost />
        <TooltipHost />
        <ConfirmModal open title="Edit">
          <button type="button" data-tooltip="In the dialog" data-test-inside="">
            ?
          </button>
        </ConfirmModal>
      </>,
    );
    const outside = placeTrigger(MIDDLE);
    expect(show(outside)!.parentElement).toBe(document.querySelector('[data-test-wu-layer]'));
    leave(outside);

    const inside = document.querySelector('[data-test-inside]')!;
    expect(show(inside)!.parentElement).toBe(document.querySelector('[data-test-wu-modal] > .wu-layer'));
  });

  test('it shows on keyboard focus, and focus leaving the trigger hides it', () => {
    renderWithServices(<TooltipHost />);
    const trigger = placeTrigger(MIDDLE);
    const other = placeTrigger({ left: 10, top: 10 }, 'Other');

    fireEvent.focusIn(trigger);
    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(tooltip()).not.toBeNull();

    fireEvent.focusOut(other);
    expect(tooltip(), 'focus out of another trigger keeps it').not.toBeNull();
    fireEvent.focusIn(document.body);
    expect(tooltip(), 'focus on a non-trigger leaves it').not.toBeNull();
    fireEvent.focusOut(trigger);
    expect(tooltip()).toBeNull();
  });

  test('a tap outside any trigger dismisses it on touch', () => {
    renderWithServices(<TooltipHost />);
    const trigger = placeTrigger(MIDDLE);
    show(trigger);

    fireEvent.touchStart(trigger);
    expect(tooltip(), 'a tap on the trigger keeps it').not.toBeNull();
    fireEvent.touchStart(document.body);
    expect(tooltip()).toBeNull();
  });

  test('hovering the shown trigger again keeps its tooltip; pointer moves inside it do not hide it', () => {
    renderWithServices(<TooltipHost />);
    const trigger = placeTrigger(MIDDLE);
    const inner = document.createElement('span');
    trigger.append(inner);
    show(trigger);

    fireEvent.mouseOver(inner);
    fireEvent.mouseOut(trigger, { relatedTarget: inner });
    fireEvent.mouseOut(document.body, { relatedTarget: trigger });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(tooltip()).not.toBeNull();
  });

  test('hovering anything that is not a trigger hides it', () => {
    renderWithServices(<TooltipHost />);
    show(placeTrigger(MIDDLE));

    fireEvent.mouseOver(document.body);
    expect(tooltip()).toBeNull();
  });

  test('scroll and resize hide a visible tooltip', () => {
    renderWithServices(<TooltipHost />);
    const trigger = placeTrigger(MIDDLE);

    fireEvent.scroll(window);
    show(trigger);
    fireEvent.scroll(window);
    expect(tooltip()).toBeNull();

    leave(trigger);
    show(trigger);
    fireEvent(window, new Event('resize'));
    expect(tooltip()).toBeNull();
  });

  test('leaving the trigger before the delay cancels the tooltip', () => {
    renderWithServices(<TooltipHost />);
    const trigger = placeTrigger(MIDDLE);

    fireEvent.mouseOver(trigger);
    leave(trigger);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(tooltip()).toBeNull();
  });

  test('moving to another trigger before the delay shows only the second', () => {
    renderWithServices(<TooltipHost />);
    const first = placeTrigger(MIDDLE, 'First');
    const second = placeTrigger({ left: 500, top: 300 }, 'Second');

    fireEvent.mouseOver(first);
    expect(show(second)!.firstChild!.textContent).toBe('Second');
  });

  test('a trigger removed during the delay never shows', () => {
    renderWithServices(<TooltipHost />);
    const trigger = placeTrigger(MIDDLE);

    fireEvent.mouseOver(trigger);
    trigger.remove();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(tooltip()).toBeNull();
  });

  test('a trigger with empty data-tooltip shows nothing', () => {
    renderWithServices(<TooltipHost />);

    expect(show(placeTrigger(MIDDLE, ''))).toBeNull();
  });

  test('the tooltip follows live data-tooltip changes and hides when it is removed', async () => {
    renderWithServices(<TooltipHost />);
    const trigger = placeTrigger(MIDDLE, 'Before');
    show(trigger);

    trigger.dataset.tooltip = 'After';
    await act(async () => {
      await Promise.resolve();
    });
    expect(tooltip()!.firstChild!.textContent).toBe('After');

    trigger.removeAttribute('data-tooltip');
    await act(async () => {
      await Promise.resolve();
    });
    expect(tooltip()).toBeNull();
  });

  test('each placement resolves to its physical side and anchors on the trigger', () => {
    renderWithServices(<TooltipHost />);
    const r = rectOf({ left: 412, top: 384 });
    const lead = Math.min(16, r.width / 2) + 16;
    const cases: Array<[string, string, Record<string, number>]> = [
      ['top', 'm-top', { left: r.left + r.width / 2, bottom: 768 - r.top + 8 }],
      ['top-start', 'm-top-left', { left: r.left + lead, top: r.top - 8 }],
      ['top-end', 'm-top-right', { left: r.right - lead, top: r.top - 8 }],
      ['bottom-start', 'm-bottom-left', { left: r.left + lead, top: r.bottom + 8 }],
      ['bottom-end', 'm-bottom-right', { left: r.right - lead, top: r.bottom + 8 }],
      ['bottom', 'm-bottom', { left: r.left + r.width / 2, top: r.bottom + 8 }],
      ['end', 'm-right', { left: r.right + 8, top: r.top + r.height / 2 }],
      ['start', 'm-left', { right: 1024 - r.left + 8, top: r.top + r.height / 2 }],
    ];

    for (const [placement, modifier, position] of cases) {
      const trigger = placeTrigger({ left: r.left, top: r.top }, 'Short', placement);
      const shown = show(trigger)!;
      expect(shown.getAttribute('class'), `${placement} renders ${modifier}`).toBe(`wu-tooltip ${modifier}`);
      for (const [side, value] of Object.entries(position)) {
        expect(parseFloat(shown.style.getPropertyValue(side)), `${placement} ${side}`).toBeCloseTo(value);
      }
      leave(trigger);
      trigger.remove();
    }
  });

  test('right to left swaps start and end', () => {
    document.documentElement.dir = 'rtl';
    renderWithServices(<TooltipHost />);

    const start = placeTrigger(MIDDLE, 'Short', 'start');
    expect(show(start)!.classList.contains('m-right')).toBe(true);
    leave(start);
    const corner = placeTrigger(MIDDLE, 'Short', 'top-start');
    expect(show(corner)!.classList.contains('m-top-right')).toBe(true);
  });

  test('a corner placement with no room on its side flips to the other corner', () => {
    renderWithServices(<TooltipHost />);

    const atLeft = placeTrigger({ left: 2, top: 300 }, 'Short', 'top-start');
    expect(show(atLeft)!.classList.contains('m-top-right')).toBe(true);
    leave(atLeft);

    const atRight = placeTrigger({ left: 980, top: 300 }, 'Short', 'bottom-end');
    expect(show(atRight)!.classList.contains('m-bottom-left')).toBe(true);
    leave(atRight);

    const nowhere = placeTrigger({ left: 2, top: 300, width: 1020 }, 'Short', 'top-start');
    expect(show(nowhere)!.classList.contains('m-top-left'), 'with no room either way it stays').toBe(true);
  });

  test('a top tooltip at the top edge flips below, a bottom one at the bottom edge flips above', () => {
    renderWithServices(<TooltipHost />);

    const atTop = placeTrigger({ left: 400, top: 10 }, 'Short', 'top');
    expect(show(atTop)!.classList.contains('m-bottom')).toBe(true);
    leave(atTop);

    const atBottom = placeTrigger({ left: 400, top: 740 }, 'Short', 'bottom');
    expect(show(atBottom)!.classList.contains('m-top')).toBe(true);
  });

  test('a side tooltip at the edge flips to the side with room', () => {
    renderWithServices(<TooltipHost />);

    const atRight = placeTrigger({ left: 980, top: 300 }, 'Short', 'end');
    expect(show(atRight)!.classList.contains('m-left')).toBe(true);
    leave(atRight);

    const atLeft = placeTrigger({ left: 2, top: 300 }, 'Short', 'start');
    expect(show(atLeft)!.classList.contains('m-right')).toBe(true);
  });

  test('a side tooltip with no room on either side moves to the block axis', () => {
    renderWithServices(<TooltipHost />);

    const upper = placeTrigger({ left: 100, top: 100, width: 824 }, 'Short', 'start');
    expect(show(upper)!.classList.contains('m-bottom'), 'in the upper half it goes below').toBe(true);
    leave(upper);

    const lower = placeTrigger({ left: 100, top: 600, width: 824 }, 'Short', 'end');
    expect(show(lower)!.classList.contains('m-top'), 'in the lower half it goes above').toBe(true);
  });

  test('an unknown position renders on top', () => {
    renderWithServices(<TooltipHost />);

    expect(show(placeTrigger(MIDDLE, 'Short', 'diagonal'))!.classList.contains('m-top')).toBe(true);
  });

  test('data-tooltip-theme light or dark sets data-theme and the surface modifier', () => {
    renderWithServices(<TooltipHost />);

    for (const theme of ['light', 'dark']) {
      const trigger = placeTrigger(MIDDLE);
      trigger.setAttribute('data-tooltip-theme', theme);
      const element = show(trigger)!;
      expect(element.getAttribute('class')).toBe('wu-tooltip m-top m-surface');
      expect(element.getAttribute('data-theme')).toBe(theme);
      leave(trigger);
    }
  });

  test('an unknown data-tooltip-theme or none keeps the default look', () => {
    renderWithServices(<TooltipHost />);

    const invalid = placeTrigger(MIDDLE);
    invalid.setAttribute('data-tooltip-theme', 'Light');
    let element = show(invalid)!;
    expect(element.getAttribute('class')).toBe('wu-tooltip m-top');
    expect(element.hasAttribute('data-theme')).toBe(false);
    leave(invalid);

    element = show(placeTrigger(MIDDLE))!;
    expect(element.getAttribute('class')).toBe('wu-tooltip m-top');
    expect(element.hasAttribute('data-theme')).toBe(false);
  });

  test('without an anchor rectangle it renders on top with no inline position', async () => {
    const { services } = renderWithServices(<TooltipHost />);
    const trigger = placeTrigger(MIDDLE, 'Before', 'bottom');
    show(trigger);

    // The anchor is dropped, then a live text change re-renders the host.
    services.tooltip.anchor = null;
    trigger.dataset.tooltip = 'Unanchored';
    await act(async () => {
      await Promise.resolve();
    });

    const shown = tooltip()!;
    expect(shown.getAttribute('class')).toBe('wu-tooltip m-bottom');
    expect(shown.style.left, 'no left').toBe('');
    expect(shown.style.top, 'no top').toBe('');
    expect(shown.style.bottom, 'no bottom').toBe('');
  });

  test('rest props land on the tooltip and style merges over the position', () => {
    renderWithServices(<TooltipHost className="custom" data-test-x="1" style={{ zIndex: 5 }} />);

    const shown = show(placeTrigger(MIDDLE))!;
    expect(shown.getAttribute('class')).toBe('wu-tooltip m-top custom');
    expect(shown.getAttribute('data-test-x')).toBe('1');
    expect(shown.style.zIndex).toBe('5');
    expect(shown.style.left).not.toBe('');
  });

  test('a ref reaches the tooltip while it shows', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithServices(<TooltipHost ref={ref} />);
    expect(ref.current).toBeNull();

    const shown = show(placeTrigger(MIDDLE))!;
    expect(ref.current).toBe(shown);
  });

  test('unmounting removes the document listeners', () => {
    const { unmount } = renderWithServices(<TooltipHost />);
    unmount();

    fireEvent.mouseOver(placeTrigger(MIDDLE));
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(tooltip()).toBeNull();
  });
});

describe('tooltip fit', () => {
  function box(rect: Box) {
    const element = document.createElement('div');
    setRect(element, rect);
    return element;
  }
  const read = (element: HTMLElement, name: string) => element.style.getPropertyValue(`--wu-tooltip--${name}`);

  test('a box inside the viewport gets no shift', () => {
    const element = box({ left: 100, top: 100, width: 200, height: 40 });
    tooltipFit(element, 'top');

    expect(read(element, 'ShiftX')).toBe('0px');
    expect(read(element, 'ShiftY')).toBe('0px');
  });

  test('a box past the right edge slides back and the arrow shifts the other way', () => {
    const element = box({ left: 900, top: 100, width: 200, height: 40 });
    tooltipFit(element, 'top');

    expect(read(element, 'ShiftX')).toBe('-84px');
    expect(read(element, 'ArrowShiftX')).toBe('84px');
    expect(read(element, 'ArrowShiftY')).toBe('0px');
  });

  test('a box past the left and top edges slides in; the arrow stops short of the corner', () => {
    const element = box({ left: -100, top: -10, width: 120, height: 40 });
    tooltipFit(element, 'bottom');

    expect(read(element, 'ShiftX')).toBe('108px');
    expect(read(element, 'ShiftY')).toBe('18px');
    expect(read(element, 'ArrowShiftX'), 'clamped to half the width minus the inset').toBe('-48px');
  });

  test('a side-placed box past the bottom edge shifts its arrow vertically', () => {
    const element = box({ left: 100, top: 750, width: 120, height: 60 });
    tooltipFit(element, 'left');

    expect(read(element, 'ShiftY')).toBe('-50px');
    expect(read(element, 'ArrowShiftX')).toBe('0px');
    expect(read(element, 'ArrowShiftY')).toBe('18px');
  });

  test('it caps an element wider than the viewport', () => {
    const element = box({ left: 0, top: 100, width: 3000, height: 20 });
    tooltipFit(element, 'top');

    expect(element.style.maxInlineSize).toBe(`${1024 - 16}px`);
  });
});
