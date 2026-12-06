import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { focusFirstControl, isTopmostDialog, openDialog, resetDialogStateForTesting } from '../src/utils/dialog-focus';
import { stubVisibility } from './helpers';

function dialogWith(html: string) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('open', '');
  dialog.innerHTML = html;
  document.body.append(dialog);
  return dialog;
}

function tab(shiftKey = false) {
  const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true });
  document.activeElement!.dispatchEvent(event);
  return event;
}

describe('dialog-focus', () => {
  let restore: () => void;

  beforeEach(() => {
    restore = stubVisibility();
  });

  afterEach(() => {
    restore();
    resetDialogStateForTesting();
    document.body.replaceChildren();
    document.body.removeAttribute('style');
  });

  test('scroll is locked while a dialog is open and restored after', () => {
    document.body.style.overflow = 'scroll';
    const release = openDialog(dialogWith('<button>A</button>'));
    expect(document.body.style.overflow).toBe('hidden');

    release();
    release();
    expect(document.body.style.overflow).toBe('scroll');
  });

  test('a nested dialog holds the lock until both release', () => {
    const outer = dialogWith('<button>Outer</button>');
    const inner = dialogWith('<button>Inner</button>');
    const releaseOuter = openDialog(outer);
    const releaseInner = openDialog(inner);

    expect(isTopmostDialog(inner)).toBe(true);
    expect(isTopmostDialog(outer)).toBe(false);
    releaseOuter();
    expect(document.body.style.overflow, 'the inner dialog still holds it').toBe('hidden');
    releaseInner();
    expect(document.body.style.overflow).toBe('');
  });

  test('a dialog removed without releasing cannot hold the lock', () => {
    const gone = dialogWith('<button>Gone</button>');
    const kept = dialogWith('<button>Kept</button>');
    openDialog(gone);
    const releaseKept = openDialog(kept);
    gone.remove();
    releaseKept();
    expect(document.body.style.overflow).toBe('');

    const alone = dialogWith('<button>Alone</button>');
    openDialog(alone);
    alone.remove();
    expect(isTopmostDialog(alone)).toBe(false);
    expect(document.body.style.overflow, 'the sweep restores it').toBe('');
  });

  test('releasing a dialog the sweep already dropped leaves the lock with the others', () => {
    const gone = dialogWith('<button>Gone</button>');
    const kept = dialogWith('<button>Kept</button>');
    const releaseGone = openDialog(gone);
    openDialog(kept);
    gone.remove();
    expect(isTopmostDialog(kept), 'the sweep dropped the removed dialog').toBe(true);

    releaseGone();
    expect(document.body.style.overflow, 'the kept dialog still holds it').toBe('hidden');
    expect(isTopmostDialog(kept)).toBe(true);
  });

  test('Tab wraps from the last control back to the first, and Shift+Tab the other way', () => {
    const dialog = dialogWith('<button id="a">A</button><input id="b"><button id="c">C</button>');
    openDialog(dialog);
    const [a, , c] = Array.from(dialog.querySelectorAll<HTMLElement>('button, input'));

    c!.focus();
    expect(tab().defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(a);

    expect(tab(true).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(c);

    a!.focus();
    expect(tab().defaultPrevented, 'Tab in the middle is left to the browser').toBe(false);
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    a!.dispatchEvent(enter);
    expect(enter.defaultPrevented, 'other keys pass').toBe(false);
  });

  test('focus outside the dialog is pulled back in', () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    const dialog = dialogWith('<button>A</button><button>B</button>');
    openDialog(dialog);

    outside.focus();
    tab();
    expect(document.activeElement!.textContent).toBe('A');
    outside.focus();
    tab(true);
    expect(document.activeElement!.textContent).toBe('B');
  });

  test('a dialog with nothing focusable keeps focus on itself', () => {
    const dialog = dialogWith('<p>Nothing</p>');
    dialog.tabIndex = -1;
    openDialog(dialog);

    expect(tab().defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(dialog);
    focusFirstControl(dialog);
    expect(document.activeElement).toBe(dialog);
  });

  test('the close and help buttons are never the first focus', () => {
    const dialog = dialogWith('<button class="wu-modal-close">x</button><button class="wu-field-help">?</button><input id="name">');
    focusFirstControl(dialog);
    expect(document.activeElement!.id).toBe('name');
  });

  test('a read-only control is never the first focus, unless nothing else is there', () => {
    const dialog = dialogWith('<input readonly id="ro"><div tabindex="0" aria-readonly="true" id="aro"></div><input id="name">');
    focusFirstControl(dialog);
    expect(document.activeElement!.id).toBe('name');

    const only = dialogWith('<button class="wu-modal-close" id="close">x</button>');
    focusFirstControl(only);
    expect(document.activeElement!.id, 'the first focusable as the fallback').toBe('close');
  });

  test('only the dialog on top traps Tab', () => {
    const outer = dialogWith('<button id="o1">O1</button><button id="o2">O2</button>');
    const inner = dialogWith('<button id="i1">I1</button>');
    openDialog(outer);
    openDialog(inner);

    document.getElementById('o2')!.focus();
    tab();
    expect(document.activeElement!.id, 'the inner dialog pulled focus').toBe('i1');
  });

  test('focus returns to the trigger, unless it is gone or focus moved on', () => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    trigger.focus();
    const dialog = dialogWith('<button>A</button>');
    const release = openDialog(dialog);
    dialog.querySelector('button')!.focus();
    release();
    expect(document.activeElement).toBe(trigger);

    const main = document.createElement('main');
    main.tabIndex = -1;
    document.body.append(main);
    const gone = document.createElement('button');
    document.body.append(gone);
    gone.focus();
    const releaseGone = openDialog(dialogWith('<button>B</button>'));
    gone.remove();
    releaseGone();
    expect(document.activeElement, 'without the trigger, main takes focus').toBe(main);

    const elsewhere = document.createElement('button');
    document.body.append(elsewhere);
    const releaseMoved = openDialog(dialogWith('<button>C</button>'));
    elsewhere.focus();
    releaseMoved();
    expect(document.activeElement, 'focus that moved on stays').toBe(elsewhere);
  });

  test('without main, focus falls back to the body', () => {
    const gone = document.createElement('button');
    document.body.append(gone);
    gone.focus();
    const release = openDialog(dialogWith('<button>B</button>'));
    gone.remove();
    release();
    expect(document.activeElement).toBe(document.body);
  });

  test('without checkVisibility, a control with no box is skipped for first focus', () => {
    restore();
    const dialog = dialogWith('<button id="hidden">H</button><button id="shown">S</button>');
    dialog.querySelector<HTMLElement>('#shown')!.getBoundingClientRect = () => ({ width: 10, height: 10 }) as DOMRect;
    focusFirstControl(dialog);
    expect(document.activeElement!.id).toBe('shown');
    restore = stubVisibility();
  });

  test('the focused control always counts as visible', () => {
    restore();
    restore = stubVisibility(false);
    const dialog = dialogWith('<button id="a">A</button><button id="b">B</button>');
    openDialog(dialog);
    document.getElementById('a')!.focus();
    expect(tab().defaultPrevented, 'the only visible control wraps to itself').toBe(true);
    expect(document.activeElement!.id).toBe('a');
  });
});
