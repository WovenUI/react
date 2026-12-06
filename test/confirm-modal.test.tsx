import { act, fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { ConfirmModal } from '../src/components/confirm-modal';
import { stubVisibility } from './helpers';

const MODAL = '[data-test-wu-confirm-modal]';
const CONFIRM = '[data-test-wu-confirm-modal-confirm]';
const CANCEL = '[data-test-wu-confirm-modal-cancel]';
const modal = () => document.querySelector<HTMLDialogElement>(MODAL)!;
const el = <T extends Element = HTMLButtonElement>(selector: string) => document.querySelector<T>(selector)!;

// jsdom lays nothing out, so the dialog box is placed by hand; the viewport origin is its backdrop.
function placeBox(dialog: HTMLDialogElement) {
  dialog.getBoundingClientRect = () => ({ left: 100, top: 100, right: 300, bottom: 300, width: 200, height: 200 }) as DOMRect;
}
const OUTSIDE = { clientX: 0, clientY: 0 };
const INSIDE = { clientX: 150, clientY: 150 };

function backdropClick(target: Element, down = OUTSIDE, up = OUTSIDE) {
  fireEvent.mouseDown(target, down);
  fireEvent.click(target, up);
}

function cancel(dialog: HTMLDialogElement) {
  return fireEvent(dialog, new Event('cancel', { cancelable: true }));
}

describe('ConfirmModal', () => {
  let onClose: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(() => {
    onClose = vi.fn<() => void>();
  });

  test('open renders a modal alertdialog with the kit classes; closed renders nothing', () => {
    const { rerender } = render(<ConfirmModal open={false} title="Delete lease" />);
    expect(document.querySelector(MODAL)).toBeNull();

    rerender(<ConfirmModal open title="Delete lease" message="This cannot be undone." />);
    expect(modal().tagName).toBe('DIALOG');
    expect(modal().open, 'opened with showModal').toBe(true);
    expect(modal().getAttribute('role')).toBe('alertdialog');
    expect(modal().getAttribute('class')).toBe('wu-modal wu-confirm-modal animated');
    expect(modal().hasAttribute('data-test-wu-modal')).toBe(true);
    expect(modal().lastElementChild!.getAttribute('class'), 'its own layer comes last').toBe('wu-layer');
  });

  test('title and message label and describe the dialog', () => {
    render(<ConfirmModal open title="Delete lease" message="This cannot be undone." />);

    const title = el<HTMLElement>('[data-test-wu-modal-title]');
    const message = el<HTMLElement>('[data-test-wu-confirm-modal-message]');
    expect(title.tagName).toBe('H2');
    expect(title.getAttribute('class')).toBe('wu-confirm-modal-title');
    expect(title.textContent).toBe('Delete lease');
    expect(message.getAttribute('class')).toBe('wu-confirm-modal-message');
    expect(modal().getAttribute('aria-labelledby')).toBe(title.id);
    expect(modal().getAttribute('aria-describedby')).toBe(message.id);
  });

  test('without title and message there are no labels', () => {
    render(<ConfirmModal open />);

    expect(modal().hasAttribute('aria-labelledby')).toBe(false);
    expect(modal().hasAttribute('aria-describedby')).toBe(false);
    expect(document.querySelector('[data-test-wu-modal-title]')).toBeNull();
  });

  test('Escape requests close while idle, and not while confirming', () => {
    const { rerender } = render(<ConfirmModal open title="Delete lease" isConfirming={false} onClose={onClose} />);
    expect(cancel(modal()), 'the native close is canceled').toBe(false);
    expect(onClose, 'Escape asked the caller to close').toHaveBeenCalledTimes(1);

    rerender(<ConfirmModal open title="Delete lease" isConfirming onClose={onClose} />);
    cancel(modal());
    expect(onClose, 'no close request mid-confirm').toHaveBeenCalledTimes(1);
    expect(modal().open, 'the dialog stays open').toBe(true);
  });

  test('closeOnEsc false ignores Escape', () => {
    render(<ConfirmModal open title="Go" closeOnEsc={false} onClose={onClose} />);

    expect(cancel(modal())).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  test('a cancel from a nested dialog is left to that dialog', () => {
    render(
      <ConfirmModal open title="Outer" onClose={onClose}>
        <dialog data-test-nested="" />
      </ConfirmModal>,
    );

    const nested = el<HTMLDialogElement>('[data-test-nested]');
    fireEvent(nested, new Event('cancel', { bubbles: true, cancelable: true }));
    fireEvent(nested, new Event('close', { bubbles: true }));
    expect(onClose).not.toHaveBeenCalled();
  });

  test('a native close the wrapper did not cause reopens the dialog and asks the caller', () => {
    render(<ConfirmModal open title="Go" onClose={onClose} />);

    modal().close();
    fireEvent(modal(), new Event('close'));

    expect(modal().open, 'reopened').toBe(true);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('a backdrop click requests close while idle, and not while confirming or opted out', () => {
    const { rerender } = render(<ConfirmModal open title="Delete lease" message="Gone." onClose={onClose} />);
    placeBox(modal());

    backdropClick(el('[data-test-wu-confirm-modal-message]'));
    expect(onClose, 'a click inside does not close it').not.toHaveBeenCalled();
    backdropClick(modal(), INSIDE, INSIDE);
    expect(onClose, 'a click on the dialog box itself does not close it').not.toHaveBeenCalled();
    backdropClick(modal(), INSIDE, OUTSIDE);
    expect(onClose, 'a press inside dragged out does not close it').not.toHaveBeenCalled();
    backdropClick(modal(), OUTSIDE, INSIDE);
    expect(onClose, 'a release inside does not close it').not.toHaveBeenCalled();
    backdropClick(modal());
    expect(onClose, 'the backdrop click asked to close').toHaveBeenCalledTimes(1);

    rerender(<ConfirmModal open title="Delete lease" message="Gone." isConfirming onClose={onClose} />);
    backdropClick(modal());
    expect(onClose, 'ignored mid-confirm').toHaveBeenCalledTimes(1);

    rerender(<ConfirmModal open title="Delete lease" message="Gone." closeOnBackdrop={false} onClose={onClose} />);
    backdropClick(modal());
    expect(onClose, 'ignored when the caller opts out').toHaveBeenCalledTimes(1);
  });

  test('subtitle renders the subject line under the title', () => {
    render(<ConfirmModal open title="Delete lease" subtitle="Unit 1204" />);

    const subject = el<HTMLElement>('[data-test-wu-confirm-modal-subject]');
    expect(subject.getAttribute('class')).toBe('wu-confirm-modal-subject');
    expect(subject.textContent).toBe('Unit 1204');
  });

  test('button labels default and follow confirmText and cancelText', () => {
    const { rerender } = render(<ConfirmModal open title="Go" />);
    expect(el(CONFIRM).textContent).toBe('Confirm');
    expect(el(CONFIRM).getAttribute('class')).toBe('wu-btn brand');
    expect(el(CANCEL).textContent).toBe('I changed my mind');
    expect(el(CANCEL).getAttribute('class')).toBe('wu-btn subtle');
    expect(el('.wu-confirm-modal-actions').contains(el(CONFIRM))).toBe(true);

    rerender(<ConfirmModal open title="Go" confirmText="Publish" cancelText="Keep draft" />);
    expect(el(CONFIRM).textContent).toBe('Publish');
    expect(el(CANCEL).textContent).toBe('Keep draft');
  });

  test('confirmingText labels the pending confirm button; it falls back to confirmText', () => {
    const { rerender } = render(<ConfirmModal open title="Delete" confirmText="Delete" confirmingText="Deleting..." isConfirming />);
    expect(el(CONFIRM).textContent).toBe('Deleting...');
    expect(el(CONFIRM).disabled).toBe(true);
    expect(el(CONFIRM).getAttribute('aria-busy')).toBe('true');
    expect(el(CANCEL).disabled).toBe(true);

    rerender(<ConfirmModal open title="Delete" confirmText="Delete" isConfirming />);
    expect(el(CONFIRM).textContent).toBe('Delete');
  });

  test('confirmVariant danger styles the confirm button and the dialog', () => {
    render(<ConfirmModal open title="Delete" confirmVariant="danger" />);

    expect(modal().classList.contains('danger')).toBe(true);
    expect(el(CONFIRM).classList.contains('danger')).toBe(true);
  });

  test('showCancel false leaves a single button', () => {
    render(<ConfirmModal open title="Export ready" confirmText="OK" showCancel={false} />);

    expect(document.querySelector(CANCEL)).toBeNull();
    expect(el(CONFIRM).textContent).toBe('OK');
  });

  test('animated adds the animated modifier unless false', () => {
    const { rerender } = render(<ConfirmModal open title="Go" animated />);
    expect(modal().classList.contains('animated')).toBe(true);

    rerender(<ConfirmModal open title="Go" animated={false} />);
    expect(modal().classList.contains('animated')).toBe(false);
  });

  test('onConfirm fires on confirm and onClose on cancel', () => {
    const onConfirm = vi.fn<() => void>();
    render(<ConfirmModal open title="Publish?" onConfirm={onConfirm} onClose={onClose} />);

    fireEvent.click(el(CONFIRM));
    fireEvent.click(el(CANCEL));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('children render after the message and actions replace the buttons', () => {
    render(
      <ConfirmModal open title="Delete" message="Gone for good." actions={<button type="button" data-test-own-action="">Archive instead</button>}>
        <p data-test-extra="">Two files are attached.</p>
      </ConfirmModal>,
    );

    const message = el('[data-test-wu-confirm-modal-message]');
    const extra = el('[data-test-extra]');
    expect(Boolean(message.compareDocumentPosition(extra) & Node.DOCUMENT_POSITION_FOLLOWING), 'children follow the message').toBe(true);
    expect(document.querySelector('.wu-confirm-modal-actions [data-test-own-action]')).not.toBeNull();
    expect(document.querySelector(CONFIRM)).toBeNull();
    expect(document.querySelector(CANCEL)).toBeNull();
  });

  test('focus moves into the dialog on open and back to the opener on close', async () => {
    // jsdom has no layout, so visibility is stubbed for this test.
    const restore = stubVisibility();
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const { rerender } = render(<ConfirmModal open title="Go" />);
    expect(document.body.style.overflow, 'page scroll is locked').toBe('hidden');

    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(document.activeElement, 'the first control takes focus').toBe(el(CANCEL));

    rerender(<ConfirmModal open={false} title="Go" />);
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe('');
    opener.remove();
    restore();
  });

  test('closing before the focus task runs cancels it', () => {
    vi.useFakeTimers();
    const { rerender } = render(<ConfirmModal open title="Go" />);
    rerender(<ConfirmModal open={false} title="Go" />);
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
  });

  test('rest props land on the dialog and className is appended', () => {
    render(<ConfirmModal open title="Go" className="extra" data-test-x="1" />);

    expect(modal().getAttribute('class')).toBe('wu-modal wu-confirm-modal animated extra');
    expect(modal().getAttribute('data-test-x')).toBe('1');
  });

  test('a ref reaches the dialog while open, and the dialog still opens', () => {
    const ref = createRef<HTMLDialogElement>();
    const { rerender } = render(<ConfirmModal open title="Go" ref={ref} />);
    expect(ref.current).toBe(modal());
    expect(modal().hasAttribute('open')).toBe(true);

    rerender(<ConfirmModal open={false} title="Go" ref={ref} />);
    expect(ref.current).toBeNull();
  });
});
