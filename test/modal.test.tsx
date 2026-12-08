import { act, fireEvent, render, renderHook } from '@testing-library/react';
import { createRef, useState, type ReactNode } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { useDialog } from '../src/components/-use-dialog';
import { Modal } from '../src/components/modal';
import { WovenProvider } from '../src/components/woven-provider';
import { useLayer } from '../src/services/layer';
import { renderWithServices, stubVisibility } from './helpers';

const MODAL = '[data-test-wu-modal]';
const TITLE = '[data-test-wu-modal-title]';
const CLOSE = '[data-test-wu-modal-close]';
const BODY = '[data-test-wu-modal-body]';
const FOOTER = '[data-test-wu-modal-footer]';
const modal = () => document.querySelector<HTMLDialogElement>(MODAL)!;
const el = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

// jsdom lays nothing out, so the dialog box is placed by hand; the viewport origin is its backdrop.
function placeBox(dialog: HTMLDialogElement) {
  dialog.getBoundingClientRect = () => ({ left: 100, top: 100, right: 300, bottom: 300, width: 200, height: 200 }) as DOMRect;
}
const OUTSIDE = { clientX: 0, clientY: 0 };

function backdropClick(target: Element) {
  fireEvent.mouseDown(target, OUTSIDE);
  fireEvent.click(target, OUTSIDE);
}

const cancel = (dialog: HTMLDialogElement) => fireEvent(dialog, new Event('cancel', { cancelable: true }));

describe('Modal', () => {
  let onClose: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(() => {
    onClose = vi.fn<() => void>();
  });

  test('bodyLabel names the body as a focusable scroll region', () => {
    const { rerender } = render(<Modal open title="Terms" onClose={onClose} />);
    expect(el(BODY).hasAttribute('tabindex'), 'no label, no tab stop').toBe(false);
    expect(el(BODY).hasAttribute('role')).toBe(false);

    rerender(<Modal open title="Terms" bodyLabel="Terms text" onClose={onClose} />);
    expect(el(BODY).getAttribute('role')).toBe('region');
    expect(el(BODY).getAttribute('tabindex')).toBe('0');
    expect(el(BODY).getAttribute('aria-label')).toBe('Terms text');
    expect(el(MODAL).hasAttribute('bodylabel'), 'not forwarded to the dialog').toBe(false);
  });

  test('a closed modal renders nothing', () => {
    const { rerender } = render(<Modal open={false} title="Edit" onClose={onClose} />);
    expect(document.querySelector(MODAL)).toBeNull();

    rerender(<Modal title="Edit" onClose={onClose} />);
    expect(document.querySelector(MODAL), 'open defaults to false').toBeNull();
  });

  test('open mounts a modal dialog and false removes it', () => {
    const { rerender } = render(<Modal open={false} title="Edit" onClose={onClose} body={<button type="button">Inside</button>} />);

    rerender(<Modal open title="Edit" onClose={onClose} body={<button type="button">Inside</button>} />);
    expect(modal().tagName).toBe('DIALOG');
    expect(modal().open, 'opened with showModal').toBe(true);
    expect(document.body.style.overflow, 'page scroll is locked').toBe('hidden');

    rerender(<Modal open={false} title="Edit" onClose={onClose} body={<button type="button">Inside</button>} />);
    expect(document.querySelector(MODAL)).toBeNull();
    expect(onClose, 'closing from open is not a close request').not.toHaveBeenCalled();
  });

  test('it renders the kit modal with the animated modifier by default', () => {
    render(<Modal open title="Edit" onClose={onClose} />);

    expect(modal().getAttribute('class')).toBe('wu-modal animated');
  });

  test('animated false drops the animated modifier, true keeps it', () => {
    const { rerender } = render(<Modal open animated={false} title="Edit" onClose={onClose} />);
    expect(modal().getAttribute('class')).toBe('wu-modal');

    rerender(<Modal open animated title="Edit" onClose={onClose} />);
    expect(modal().getAttribute('class')).toBe('wu-modal animated');
  });

  test('sizes map to kit width modifiers', () => {
    const cases = { sm: 'sm', lg: 'lg', xl: 'lg', full: 'full' } as const;
    for (const [size, modifier] of Object.entries(cases)) {
      const { unmount } = render(<Modal open size={size} title="Edit" onClose={onClose} />);
      expect(modal().getAttribute('class'), `${size} renders ${modifier}`).toBe(`wu-modal ${modifier} animated`);
      unmount();
    }
  });

  test('md and unknown sizes render the default width', () => {
    for (const size of ['md', 'huge', 'toString']) {
      const { unmount } = render(<Modal open size={size} title="Edit" onClose={onClose} />);
      expect(modal().getAttribute('class'), `${size} renders the default`).toBe('wu-modal animated');
      unmount();
    }
  });

  test('title renders an h2 that names the dialog', () => {
    render(<Modal open title="Cancel lease?" onClose={onClose} />);

    const title = el(`.wu-modal-header ${TITLE}`);
    expect(title.tagName).toBe('H2');
    expect(title.getAttribute('class')).toBe('wu-modal-title');
    expect(title.textContent).toBe('Cancel lease?');
    expect(title.id).toBeTruthy();
    expect(modal().getAttribute('aria-labelledby')).toBe(title.id);
    expect(title.parentElement!.getAttribute('class')).toBe('flex col gap-1 min-w-0');
  });

  test('no title and no header render no header and no name', () => {
    render(
      <Modal open onClose={onClose}>
        Body
      </Modal>,
    );

    expect(document.querySelector('.wu-modal-header')).toBeNull();
    expect(document.querySelector(CLOSE)).toBeNull();
    expect(modal().hasAttribute('aria-labelledby')).toBe(false);
  });

  test('subtitle renders a muted small Text under the title', () => {
    render(<Modal open title="Cancel lease?" subtitle="Unit 1204" onClose={onClose} />);

    const subtitle = el('[data-test-wu-modal-subtitle]');
    expect(subtitle.textContent).toBe('Unit 1204');
    expect(subtitle.getAttribute('class')).toBe('wu-text sm muted');
  });

  test('subtitle needs title', () => {
    render(
      <Modal open subtitle="Orphan" onClose={onClose}>
        Body
      </Modal>,
    );

    expect(document.querySelector('[data-test-wu-modal-subtitle]')).toBeNull();
  });

  test('no subtitle renders no subtitle', () => {
    render(<Modal open title="Edit" onClose={onClose} />);

    expect(document.querySelector('[data-test-wu-modal-subtitle]')).toBeNull();
  });

  test('the close button requests close and the caller decides', () => {
    render(<Modal open title="Edit" onClose={onClose} />);

    const close = el<HTMLButtonElement>(CLOSE);
    expect(close.tagName).toBe('BUTTON');
    expect(close.getAttribute('type')).toBe('button');
    expect(close.getAttribute('class')).toBe('wu-modal-close');
    expect(close.getAttribute('aria-label')).toBe('Close');
    fireEvent.click(close);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose.mock.calls[0]).toEqual([]);
    expect(modal(), 'it stays mounted while open is true').not.toBeNull();
  });

  test('showClose false hides the close button; true shows it', () => {
    const { rerender } = render(<Modal open showClose={false} title="Edit" onClose={onClose} />);
    expect(document.querySelector(CLOSE)).toBeNull();
    expect(document.querySelector(TITLE)).not.toBeNull();

    rerender(<Modal open showClose title="Edit" onClose={onClose} />);
    expect(document.querySelector(CLOSE)).not.toBeNull();
  });

  test('a header node replaces title, subtitle and close', () => {
    render(<Modal open title="Ignored" subtitle="Ignored too" onClose={onClose} header={<h2 data-test-own-title="">Custom</h2>} body="Body" />);

    expect(el('.wu-modal-header [data-test-own-title]').textContent).toBe('Custom');
    expect(document.querySelector(TITLE)).toBeNull();
    expect(document.querySelector(CLOSE)).toBeNull();
    expect(document.querySelector('[data-test-wu-modal-subtitle]')).toBeNull();
    expect(modal().getAttribute('aria-labelledby')).toMatch(/^wu-modal-title-/);
  });

  test('a header function receives the title id, which names the dialog', () => {
    render(
      <Modal
        open
        onClose={onClose}
        header={(titleId) => (
          <h2 id={titleId} data-test-own-title="">
            Custom
          </h2>
        )}
      />,
    );

    const id = el('[data-test-own-title]').id;
    expect(id.startsWith('wu-modal-title-'), 'the id is the modal title id').toBe(true);
    expect(modal().getAttribute('aria-labelledby')).toBe(id);
  });

  test('the default block renders in the body', () => {
    render(
      <Modal open title="Edit" onClose={onClose}>
        <p data-test-content="">Text</p>
      </Modal>,
    );

    expect(el(`${BODY} [data-test-content]`).textContent).toBe('Text');
    expect(el(BODY).getAttribute('class')).toBe('wu-modal-body');
  });

  test('body renders in the body and wins over children', () => {
    render(
      <Modal open title="Edit" onClose={onClose} body={<p data-test-content="">Named</p>}>
        <p data-test-ignored="">Ignored</p>
      </Modal>,
    );

    expect(el(`${BODY} [data-test-content]`).textContent).toBe('Named');
    expect(document.querySelector('[data-test-ignored]')).toBeNull();
  });

  test('the body element renders even when empty', () => {
    render(<Modal open title="Edit" onClose={onClose} />);

    expect(el(BODY).textContent).toBe('');
  });

  test('footer renders the kit footer, and none without it', () => {
    const save = (
      <button type="button" data-test-save="">
        Save
      </button>
    );
    const { rerender } = render(<Modal open title="Edit" onClose={onClose} body="Body" footer={save} />);
    expect(el(FOOTER).tagName).toBe('FOOTER');
    expect(el(FOOTER).getAttribute('class')).toBe('wu-modal-footer');
    expect(el(`${FOOTER} [data-test-save]`).textContent).toBe('Save');

    rerender(<Modal open title="Edit" onClose={onClose} body="Body" />);
    expect(document.querySelector(FOOTER)).toBeNull();
  });

  test('Escape requests close with no arguments and the caller decides', () => {
    render(<Modal open title="Edit" onClose={onClose} />);

    expect(cancel(modal()), 'the native close is canceled').toBe(false);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose.mock.calls[0]).toEqual([]);
    expect(modal().open, 'the dialog stays open while open is true').toBe(true);
  });

  test('Escape followed by the caller closing removes the modal', () => {
    function Host() {
      const [open, setOpen] = useState(true);
      return <Modal open={open} title="Edit" onClose={() => setOpen(false)} />;
    }
    render(<Host />);

    act(() => {
      cancel(modal());
    });

    expect(document.querySelector(MODAL)).toBeNull();
  });

  test('closeOnEsc false ignores Escape; true keeps it', () => {
    const { rerender } = render(<Modal open closeOnEsc={false} title="Edit" onClose={onClose} />);
    cancel(modal());
    expect(onClose).not.toHaveBeenCalled();
    expect(modal().open).toBe(true);

    rerender(<Modal open closeOnEsc title="Edit" onClose={onClose} />);
    cancel(modal());
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('a backdrop click requests close, a click inside does not', () => {
    render(<Modal open title="Edit" onClose={onClose} body={<p data-test-content="">Text</p>} />);
    placeBox(modal());

    backdropClick(el('[data-test-content]'));
    expect(onClose, 'a click inside is ignored').not.toHaveBeenCalled();

    backdropClick(modal());
    expect(onClose, 'the backdrop click asked to close').toHaveBeenCalledTimes(1);
    expect(modal(), 'the caller decides').not.toBeNull();
  });

  test('closeOnBackdrop false ignores a backdrop click; true keeps it', () => {
    const { rerender } = render(<Modal open closeOnBackdrop={false} title="Edit" onClose={onClose} />);
    placeBox(modal());
    backdropClick(modal());
    expect(onClose).not.toHaveBeenCalled();

    rerender(<Modal open closeOnBackdrop title="Edit" onClose={onClose} />);
    backdropClick(modal());
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('a cancel from a nested dialog is left to that dialog', () => {
    render(
      <Modal open title="Outer" onClose={onClose}>
        <dialog data-test-nested="" />
      </Modal>,
    );

    const nested = el('[data-test-nested]');
    fireEvent(nested, new Event('cancel', { bubbles: true, cancelable: true }));
    fireEvent(nested, new Event('close', { bubbles: true }));
    expect(onClose).not.toHaveBeenCalled();
  });

  test('a native close the wrapper did not cause reopens the dialog and asks the caller', () => {
    render(<Modal open title="Edit" onClose={onClose} />);

    modal().close();
    fireEvent(modal(), new Event('close'));

    expect(modal().open, 'reopened').toBe(true);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('a close request without onClose does not throw', () => {
    render(<Modal open title="Edit" />);
    placeBox(modal());

    fireEvent.click(el(CLOSE));
    cancel(modal());
    backdropClick(modal());

    expect(modal()).not.toBeNull();
  });

  test('focus moves to the first control, skipping the close button, and back to the opener on close', async () => {
    const restore = stubVisibility();
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const body = (
      <button type="button" data-test-inside="">
        Inside
      </button>
    );
    const { rerender } = render(<Modal open title="Edit" onClose={onClose} body={body} />);

    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(document.activeElement).toBe(el('[data-test-inside]'));

    rerender(<Modal open={false} title="Edit" onClose={onClose} body={body} />);
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe('');
    opener.remove();
    restore();
  });

  test('it renders its own layer as the last child and registers it', () => {
    const { services } = renderWithServices(
      <Modal
        open
        title="Edit"
        onClose={onClose}
        body={
          <button type="button" data-test-inside="">
            Inside
          </button>
        }
        footer={<span>F</span>}
      />,
    );

    const layer = modal().querySelector(':scope > .wu-layer');
    expect(layer).not.toBeNull();
    expect(modal().lastElementChild, 'after the footer').toBe(layer);
    expect(services.layer.elementFor(el('[data-test-inside]'))).toBe(layer);
  });

  test('rest props land on the dialog and className is appended', () => {
    render(<Modal open title="Edit" onClose={onClose} className="custom" data-test-x="1" />);

    expect(modal().getAttribute('class')).toBe('wu-modal animated custom');
    expect(modal().getAttribute('data-test-x')).toBe('1');
  });

  test('a ref reaches the dialog while open, and the dialog still opens', () => {
    const ref = createRef<HTMLDialogElement>();
    const { rerender } = render(<Modal open title="Edit" onClose={onClose} ref={ref} />);
    expect(ref.current).toBe(modal());
    expect(modal().hasAttribute('open')).toBe(true);

    rerender(<Modal open={false} title="Edit" onClose={onClose} ref={ref} />);
    expect(ref.current).toBeNull();
  });
});

// The private hook behind Modal, Drawer and ConfirmModal, driven on a bare dialog.
describe('useDialog', () => {
  const bareDialog = () => {
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    return dialog;
  };

  test('a dialog already open is not shown again, and one without a .wu-layer registers none', () => {
    const dialog = bareDialog();
    dialog.setAttribute('open', '');
    const showModal = vi.spyOn(dialog, 'showModal');
    let register: ReturnType<typeof vi.spyOn> | undefined;
    const wrapper = ({ children }: { children: ReactNode }) => <WovenProvider hosts={false}>{children}</WovenProvider>;
    const { unmount } = renderHook(
      () => {
        const layer = useLayer();
        register ??= vi.spyOn(layer, 'registerDialogLayer');
        useDialog({ current: dialog }, true, {});
      },
      { wrapper },
    );

    expect(showModal).not.toHaveBeenCalled();
    expect(register).not.toHaveBeenCalled();
    unmount();
    expect(dialog.open, 'closed on cleanup').toBe(false);
    dialog.remove();
  });

  test('a native close after the dialog left the document asks the caller without reopening', () => {
    const dialog = bareDialog();
    const onClose = vi.fn();
    renderHook(() => useDialog({ current: dialog }, true, { onClose }));
    const showModal = vi.spyOn(dialog, 'showModal');

    dialog.remove();
    dialog.removeAttribute('open');
    fireEvent(dialog, new Event('close'));
    expect(showModal).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('a dialog the browser already closed is not closed again on cleanup', () => {
    const dialog = bareDialog();
    const { unmount } = renderHook(() => useDialog({ current: dialog }, true, {}));
    dialog.removeAttribute('open');
    const close = vi.spyOn(dialog, 'close');

    unmount();
    expect(close).not.toHaveBeenCalled();
    dialog.remove();
  });
});
