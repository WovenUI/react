import { act, fireEvent, render, renderHook } from '@testing-library/react';
import { createRef, StrictMode, useState } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { useDialogTransition } from '../src/components/-use-dialog-transition';
import { Drawer } from '../src/components/drawer';
import { Modal } from '../src/components/modal';
import { renderWithServices, stubVisibility } from './helpers';

const DRAWER = '[data-test-wu-drawer]';
const drawer = () => document.querySelector<HTMLDialogElement>(DRAWER)!;
const el = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

// Every transition step is a zero or computed timeout; jsdom computes no transition, so 0.
const settle = () =>
  act(async () => {
    for (let i = 0; i < 4; i++) await new Promise((resolve) => setTimeout(resolve, 0));
  });

// jsdom lays nothing out, so the drawer box is placed by hand at the inline end.
function placeBox(dialog: HTMLDialogElement) {
  dialog.getBoundingClientRect = () => ({ left: 500, top: 0, right: 900, bottom: 800, width: 400, height: 800 }) as DOMRect;
}
const OUTSIDE = { clientX: 0, clientY: 0 };

function backdropClick(target: Element) {
  fireEvent.mouseDown(target, OUTSIDE);
  fireEvent.click(target, OUTSIDE);
}

const cancel = (dialog: Element) => fireEvent(dialog, new Event('cancel', { cancelable: true }));

describe('Drawer', () => {
  let onClose: ReturnType<typeof vi.fn<() => void>>;
  let onClosed: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(() => {
    onClose = vi.fn<() => void>();
    onClosed = vi.fn<() => void>();
  });

  test('bodyLabel names the body as a focusable scroll region', async () => {
    const { rerender } = render(<Drawer open title="Terms" onClose={onClose} />);
    await settle();
    expect(el('[data-test-wu-drawer-body]').hasAttribute('tabindex'), 'no label, no tab stop').toBe(false);
    expect(el('[data-test-wu-drawer-body]').hasAttribute('role')).toBe(false);

    rerender(<Drawer open title="Terms" bodyLabel="Terms text" onClose={onClose} />);
    await settle();
    expect(el('[data-test-wu-drawer-body]').getAttribute('role')).toBe('region');
    expect(el('[data-test-wu-drawer-body]').getAttribute('tabindex')).toBe('0');
    expect(el('[data-test-wu-drawer-body]').getAttribute('aria-label')).toBe('Terms text');
    expect(el(DRAWER).hasAttribute('bodylabel'), 'not forwarded to the dialog').toBe(false);
  });

  test('it mounts on open, opens as a modal, and unmounts after the leave transition', async () => {
    const inside = (
      <button type="button" id="inside">
        Inside
      </button>
    );
    const { rerender } = render(<Drawer open={false} title="Edit" onClose={onClose} onClosed={onClosed} body={inside} />);
    await settle();
    expect(document.querySelector(DRAWER), 'a closed drawer renders nothing').toBeNull();
    expect(onClosed, 'never mounted, so no onClosed').not.toHaveBeenCalled();

    rerender(<Drawer open title="Edit" onClose={onClose} onClosed={onClosed} body={inside} />);
    await settle();
    expect(drawer().tagName).toBe('DIALOG');
    expect(drawer().open, 'opened with showModal').toBe(true);
    expect(document.body.style.overflow, 'page scroll is locked while open').toBe('hidden');

    vi.useFakeTimers();
    rerender(<Drawer open={false} title="Edit" onClose={onClose} onClosed={onClosed} body={inside} />);
    act(() => {
      vi.advanceTimersToNextTimer();
    });
    expect(drawer(), 'still mounted through the leave transition').not.toBeNull();
    expect(drawer().open, 'but closed, so the kit animates it out').toBe(false);

    act(() => {
      vi.advanceTimersToNextTimer();
    });
    expect(document.querySelector(DRAWER), 'it unmounts after the transition').toBeNull();
    expect(onClosed, 'onClosed fired once').toHaveBeenCalledTimes(1);
    expect(document.body.style.overflow, 'page scroll is released').toBe('');
    expect(onClose, 'closing from open is not a close request').not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  test('the leave waits for the transition duration of the dialog', async () => {
    vi.useFakeTimers();
    const { rerender } = render(<Drawer open title="Edit" onClosed={onClosed} style={{ transitionDuration: '0.3s' }} />);

    rerender(<Drawer open={false} title="Edit" onClosed={onClosed} style={{ transitionDuration: '0.3s' }} />);
    act(() => {
      vi.advanceTimersByTime(0);
    });
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(drawer(), 'mounted during the transition').not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(document.querySelector(DRAWER)).toBeNull();
    expect(onClosed).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  test('reopening during the leave keeps it mounted and opens it again', async () => {
    const { rerender } = render(<Drawer open title="Edit" onClosed={onClosed} />);
    rerender(<Drawer open={false} title="Edit" onClosed={onClosed} />);
    rerender(<Drawer open title="Edit" onClosed={onClosed} />);
    await settle();

    expect(drawer().open).toBe(true);
    expect(onClosed).not.toHaveBeenCalled();
  });

  test('unmounted while still mounted, onClosed is called on the next task', async () => {
    const { unmount } = render(<Drawer open title="Edit" onClosed={onClosed} />);

    unmount();
    expect(onClosed, 'queued, not inside the unmount').not.toHaveBeenCalled();
    await settle();
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  test('a pending enter is dropped when the flag turns back off', async () => {
    const { rerender } = render(<Drawer open={false} title="Edit" onClosed={onClosed} />);
    await settle();

    rerender(<Drawer open title="Edit" onClosed={onClosed} />);
    rerender(<Drawer open={false} title="Edit" onClosed={onClosed} />);
    await settle();

    expect(document.querySelector(DRAWER), 'the enter never ran').toBeNull();
    expect(onClosed, 'nothing was mounted, so nothing closed').not.toHaveBeenCalled();
  });

  test('a StrictMode remount does not report a close', async () => {
    render(
      <StrictMode>
        <Drawer open title="Edit" onClosed={onClosed} />
      </StrictMode>,
    );
    await settle();

    expect(drawer().open).toBe(true);
    expect(onClosed).not.toHaveBeenCalled();
  });

  test('unmounted while closed, onClosed is not called', async () => {
    const { unmount } = render(<Drawer open={false} title="Edit" onClosed={onClosed} />);

    unmount();
    await settle();
    expect(onClosed).not.toHaveBeenCalled();
  });

  test('Escape closes only the dialog on top', async () => {
    const onModalClose = vi.fn();
    function Host({ confirm }: { confirm: boolean }) {
      return (
        <Drawer
          open
          title="Edit"
          onClose={onClose}
          body={
            <>
              <button type="button" id="inside">
                Inside
              </button>
              <Modal open={confirm} title="Confirm" onClose={onModalClose} body={<button type="button">Confirm</button>} />
            </>
          }
        />
      );
    }
    const { rerender } = render(<Host confirm={false} />);
    // Opened after the drawer, the way a confirm dialog appears in the product.
    rerender(<Host confirm />);

    expect(drawer()).not.toBeNull();
    expect(document.querySelector('[data-test-wu-modal]')).not.toBeNull();

    // The browser sends Escape to the topmost modal dialog as its cancel event; it bubbles.
    fireEvent(el('[data-test-wu-modal]'), new Event('cancel', { bubbles: true, cancelable: true }));

    expect(onModalClose).toHaveBeenCalledTimes(1);
    expect(onClose, 'the drawer underneath did not close').not.toHaveBeenCalled();
  });

  test('a backdrop click closes it, and closeOnBackdrop false does not', async () => {
    function Host({ allow }: { allow: boolean }) {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button type="button" data-test-reopen="" onClick={() => setOpen(true)} />
          <Drawer open={open} title="Edit" closeOnBackdrop={allow} onClose={() => setOpen(false)} body="Body" />
        </>
      );
    }
    const { rerender } = render(<Host allow />);
    placeBox(drawer());

    backdropClick(el('[data-test-wu-drawer-body]'));
    await settle();
    expect(drawer().open, 'a click inside the drawer does not close it').toBe(true);

    backdropClick(drawer());
    await settle();
    expect(document.querySelector(DRAWER), 'the backdrop click closed it').toBeNull();

    rerender(<Host allow={false} />);
    fireEvent.click(el('[data-test-reopen]'));
    await settle();
    placeBox(drawer());
    backdropClick(drawer());
    await settle();
    expect(drawer().open, 'ignored when the caller opts out').toBe(true);
  });

  test('the close button requests close and the caller decides', () => {
    render(<Drawer open title="Edit" onClose={onClose} />);

    const close = el('[data-test-wu-drawer-close]');
    expect(close.tagName).toBe('BUTTON');
    expect(close.getAttribute('class')).toBe('wu-drawer-close');
    expect(close.getAttribute('aria-label')).toBe('Close');
    fireEvent.click(close);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(drawer().open).toBe(true);
  });

  test('a close request without onClose does not throw', () => {
    render(<Drawer open title="Edit" />);

    fireEvent.click(el('[data-test-wu-drawer-close]'));
    cancel(drawer());
    expect(drawer().open).toBe(true);
  });

  test('title renders an h2 that names the dialog', () => {
    render(<Drawer open title="Edit unit" />);

    const title = el('[data-test-wu-drawer-title]');
    expect(title.tagName).toBe('H2');
    expect(title.getAttribute('class')).toBe('wu-drawer-title');
    expect(title.textContent).toBe('Edit unit');
    expect(title.parentElement!.getAttribute('class')).toBe('wu-drawer-header');
    expect(drawer().getAttribute('aria-labelledby')).toBe(title.id);
  });

  test('no title and no header render no header and no name', () => {
    render(
      <Drawer open>
        <p data-test-content="">Text</p>
      </Drawer>,
    );

    expect(document.querySelector('.wu-drawer-header')).toBeNull();
    expect(drawer().hasAttribute('aria-labelledby')).toBe(false);
    expect(el('[data-test-wu-drawer-body] [data-test-content]').textContent).toBe('Text');
    expect(el('[data-test-wu-drawer-body]').getAttribute('class')).toBe('wu-drawer-body');
  });

  test('body wins over children', () => {
    render(
      <Drawer open body={<p data-test-content="">Named</p>}>
        <p data-test-ignored="">Ignored</p>
      </Drawer>,
    );

    expect(el('[data-test-wu-drawer-body] [data-test-content]').textContent).toBe('Named');
    expect(document.querySelector('[data-test-ignored]')).toBeNull();
  });

  test('a native close the caller did not ask for reopens the dialog and requests close', () => {
    render(<Drawer open title="Edit" onClose={onClose} />);

    // Stands in for a repeated Escape, which closes the dialog without a cancelable cancel event.
    drawer().close();
    fireEvent(drawer(), new Event('close'));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(drawer().open, 'reopened, since the caller owns the open state').toBe(true);
  });

  test('placement maps to the kit dock modifiers', () => {
    render(
      <>
        <Drawer open title="Start" placement="start" data-test-dock="start" />
        <Drawer open title="Bottom" placement="bottom" data-test-dock="bottom" />
        <Drawer open title="Top" placement="top" data-test-dock="top" />
        <Drawer open title="End" placement="end" data-test-dock="end" />
        <Drawer open title="Odd" placement="sideways" data-test-dock="odd" />
      </>,
    );

    expect(el('[data-test-dock="start"]').getAttribute('class')).toBe('wu-drawer inline-start lg animated');
    expect(el('[data-test-dock="bottom"]').getAttribute('class')).toBe('wu-drawer bottom lg animated');
    expect(el('[data-test-dock="top"]').getAttribute('class'), 'top renders bottom').toBe('wu-drawer bottom lg animated');
    expect(el('[data-test-dock="end"]').getAttribute('class')).toBe('wu-drawer lg animated');
    expect(el('[data-test-dock="odd"]').getAttribute('class')).toBe('wu-drawer lg animated');
  });

  test('size maps to the kit width and defaults to lg', () => {
    render(
      <>
        <Drawer open title="Small" size="sm" data-test-width="sm" />
        <Drawer open title="Medium" size="md" data-test-width="md" />
        <Drawer open title="Large" size="lg" data-test-width="lg" />
        <Drawer open title="Default" data-test-width="none" />
        <Drawer open title="Unknown" size="huge" data-test-width="huge" />
      </>,
    );

    expect(el('[data-test-width="sm"]').getAttribute('class')).toBe('wu-drawer sm animated');
    expect(el('[data-test-width="md"]').getAttribute('class')).toBe('wu-drawer animated');
    expect(el('[data-test-width="lg"]').getAttribute('class')).toBe('wu-drawer lg animated');
    expect(el('[data-test-width="none"]').getAttribute('class')).toBe('wu-drawer lg animated');
    expect(el('[data-test-width="huge"]').getAttribute('class')).toBe('wu-drawer lg animated');
  });

  test('animated adds the animated modifier unless false', () => {
    render(
      <>
        <Drawer open title="Moving" animated data-test-motion="on" />
        <Drawer open title="Still" animated={false} data-test-motion="off" />
      </>,
    );

    expect(el('[data-test-motion="on"]').classList.contains('animated')).toBe(true);
    expect(el('[data-test-motion="off"]').classList.contains('animated')).toBe(false);
  });

  test('closeOnEsc false ignores Escape', () => {
    const { rerender } = render(<Drawer open title="Edit" closeOnEsc onClose={onClose} />);
    expect(cancel(drawer()), 'the native close is canceled').toBe(false);
    expect(onClose, 'Escape requests close by default').toHaveBeenCalledTimes(1);

    rerender(<Drawer open title="Edit" closeOnEsc={false} onClose={onClose} />);
    cancel(drawer());
    expect(onClose, 'ignored when the caller opts out').toHaveBeenCalledTimes(1);
  });

  test('a header node replaces the title; footer renders the action row', () => {
    render(
      <Drawer
        open
        title="Ignored"
        header={<h2 data-test-own-title="">Custom header</h2>}
        body="Body"
        footer={
          <button type="button" data-test-save="">
            Save
          </button>
        }
      />,
    );

    expect(el('.wu-drawer-header [data-test-own-title]').textContent).toBe('Custom header');
    expect(document.querySelector('[data-test-wu-drawer-title]')).toBeNull();
    expect(document.querySelector('[data-test-wu-drawer-close]')).toBeNull();
    expect(drawer().getAttribute('aria-labelledby')).toMatch(/^wu-drawer-title-/);
    expect(el('[data-test-wu-drawer-footer]').tagName).toBe('FOOTER');
    expect(el('[data-test-wu-drawer-footer]').getAttribute('class')).toBe('wu-drawer-footer');
    expect(el('[data-test-wu-drawer-footer] [data-test-save]')).not.toBeNull();
  });

  test('a header function receives the title id; no footer renders no footer', () => {
    render(
      <Drawer
        open
        header={(titleId) => (
          <h2 id={titleId} data-test-own-title="">
            Custom
          </h2>
        )}
      />,
    );

    expect(drawer().getAttribute('aria-labelledby')).toBe(el('[data-test-own-title]').id);
    expect(document.querySelector('[data-test-wu-drawer-footer]')).toBeNull();
  });

  test('focus moves to the first control, skipping the close button, and back to the opener', async () => {
    const restore = stubVisibility();
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const body = (
      <button type="button" data-test-inside="">
        Inside
      </button>
    );
    const { rerender } = render(<Drawer open title="Edit" body={body} />);
    await settle();
    expect(document.activeElement).toBe(el('[data-test-inside]'));

    rerender(<Drawer open={false} title="Edit" body={body} />);
    await settle();
    expect(document.activeElement).toBe(opener);
    opener.remove();
    restore();
  });

  test('it renders its own layer as the last child and registers it', () => {
    const { services } = renderWithServices(
      <Drawer
        open
        title="Edit"
        body={
          <button type="button" data-test-inside="">
            Inside
          </button>
        }
      />,
    );

    const layer = drawer().querySelector(':scope > .wu-layer');
    expect(layer).not.toBeNull();
    expect(drawer().lastElementChild).toBe(layer);
    expect(services.layer.elementFor(el('[data-test-inside]'))).toBe(layer);
  });

  test('rest props land on the dialog and className is appended', () => {
    render(<Drawer open title="Edit" className="custom" data-test-x="1" />);

    expect(drawer().getAttribute('class')).toBe('wu-drawer lg animated custom');
    expect(drawer().getAttribute('data-test-x')).toBe('1');
  });

  test('a ref reaches the dialog', () => {
    const ref = createRef<HTMLDialogElement>();
    render(<Drawer open title="Edit" ref={ref} />);

    expect(ref.current).toBe(drawer());
  });
});

// The private hook that sequences the Drawer transition, without a marker element.
describe('useDialogTransition', () => {
  test('with no marker and no connected dialog the leave steps run without waiting', async () => {
    const onHide = vi.fn();
    const onHidden = vi.fn();
    renderHook(() => useDialogTransition({ current: null }, false, { onHide, onHidden, durationFrom: () => document.createElement('dialog') }));
    await settle();

    expect(onHide).toHaveBeenCalledTimes(1);
    expect(onHidden).toHaveBeenCalledTimes(1);
  });
});
