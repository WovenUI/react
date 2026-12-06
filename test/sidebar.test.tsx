import { act, fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Sidebar } from '../src/components/sidebar';
import { renderWithServices } from './helpers';

const NAV = '[data-test-wu-sidebar]';
const DRAWER = '[data-test-wu-sidebar-drawer]';
const nav = () => document.querySelector<HTMLElement>(NAV)!;
const drawer = () => document.querySelector<HTMLDialogElement>(DRAWER)!;

// jsdom lays nothing out, so the drawer box is placed by hand; the viewport origin is its backdrop.
function placeBox(dialog: HTMLDialogElement) {
  dialog.getBoundingClientRect = () => ({ left: 0, top: 10, right: 300, bottom: 600, width: 300, height: 590 }) as DOMRect;
}
const OUTSIDE = { clientX: 0, clientY: 0 };
const INSIDE = { clientX: 20, clientY: 20 };

function backdropClick(target: Element, point = OUTSIDE) {
  fireEvent.mouseDown(target, point);
  fireEvent.click(target, point);
}

const cancel = (dialog: HTMLDialogElement) => fireEvent(dialog, new Event('cancel', { cancelable: true }));

describe('Sidebar', () => {
  const original = Object.getOwnPropertyDescriptor(window, 'matchMedia');
  let narrow: boolean;
  let listeners: Array<() => void>;
  let onDismiss: ReturnType<typeof vi.fn<() => void>>;

  // Stubs the md query so both modes render.
  beforeEach(() => {
    narrow = false;
    listeners = [];
    onDismiss = vi.fn<() => void>();
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: (query: string) => ({
        matches: narrow,
        media: query,
        addEventListener: (_type: string, listener: () => void) => listeners.push(listener),
        removeEventListener: (_type: string, listener: () => void) => {
          listeners = listeners.filter((l) => l !== listener);
        },
      }),
    });
  });

  afterEach(() => {
    if (original) Object.defineProperty(window, 'matchMedia', original);
    else delete (window as Partial<Window>).matchMedia;
  });

  const setNarrow = (value: boolean) =>
    act(() => {
      narrow = value;
      listeners.forEach((listener) => listener());
    });

  test('it renders a nav named Main by default', () => {
    render(<Sidebar />);

    expect(nav().tagName).toBe('NAV');
    expect(nav().getAttribute('class')).toBe('wu-sidebar');
    expect(nav().getAttribute('aria-label')).toBe('Main');
    expect(document.querySelector(DRAWER)).toBeNull();
  });

  test('without matchMedia it renders the inline nav', () => {
    delete (window as Partial<Window>).matchMedia;
    render(<Sidebar dismissible open />);

    expect(document.querySelector(DRAWER)).toBeNull();
    expect(nav()).not.toBeNull();
  });

  test('the server render is the inline nav, even below md', () => {
    narrow = true;
    const html = renderToString(<Sidebar dismissible open />);

    expect(html).toContain('<nav');
    expect(html).not.toContain('<dialog');
  });

  test('label names the nav', () => {
    render(<Sidebar label="Settings" />);

    expect(nav().getAttribute('aria-label')).toBe('Settings');
  });

  test('collapsed, pinned and animated add their kit modifiers', () => {
    const { rerender } = render(<Sidebar collapsed />);
    expect(nav().getAttribute('class')).toBe('wu-sidebar collapsed');

    rerender(<Sidebar pinned />);
    expect(nav().getAttribute('class')).toBe('wu-sidebar pinned');

    rerender(<Sidebar animated />);
    expect(nav().getAttribute('class')).toBe('wu-sidebar animated');

    rerender(<Sidebar collapsed pinned animated />);
    expect(nav().getAttribute('class')).toBe('wu-sidebar collapsed pinned animated');
  });

  test('brandTitle and brandSubtitle render the header', () => {
    render(<Sidebar brandTitle="WovenUI" brandSubtitle="React kit" />);

    expect(document.querySelector(`${NAV} > .wu-sidebar-header .wu-title.sm`)!.textContent).toBe('WovenUI');
    expect(document.querySelector(`${NAV} .wu-sidebar-header .text-sm.text-muted`)!.textContent).toBe('React kit');
  });

  test('brandTitle alone renders no subtitle line', () => {
    render(<Sidebar brandTitle="WovenUI" />);

    expect(document.querySelector('.wu-sidebar-header .wu-title')!.textContent).toBe('WovenUI');
    expect(document.querySelector('.wu-sidebar-header .text-muted')).toBeNull();
  });

  test('no brand renders no header', () => {
    render(<Sidebar brandSubtitle="Orphan" />);

    expect(document.querySelector('.wu-sidebar-header')).toBeNull();
  });

  test('brand replaces the brand title', () => {
    render(
      <Sidebar brandTitle="Ignored" brand={<img alt="Logo" data-test-logo="" />}>
        Nav
      </Sidebar>,
    );

    expect(document.querySelector('.wu-sidebar-header [data-test-logo]')).not.toBeNull();
    expect(document.querySelector('.wu-sidebar-header .wu-title')).toBeNull();
    expect(nav().textContent).not.toContain('Ignored');
  });

  test('the default block renders the navigation content', () => {
    render(
      <Sidebar brandTitle="Kit">
        <ul className="wu-sidebar-list" data-test-nav-list="">
          <li>Units</li>
        </ul>
      </Sidebar>,
    );

    expect(document.querySelector(`${NAV} > [data-test-nav-list]`)!.textContent).toBe('Units');
  });

  test('footer renders last, and none without it', () => {
    const { rerender } = render(
      <Sidebar footer="12 pages">
        <ul data-test-nav-list="" />
      </Sidebar>,
    );
    expect(document.querySelector('.wu-sidebar-footer')!.textContent).toBe('12 pages');
    expect(nav().lastElementChild).toBe(document.querySelector('.wu-sidebar-footer'));

    rerender(<Sidebar footer={<span data-test-count="">12</span>}>Nav</Sidebar>);
    expect(document.querySelector('.wu-sidebar-footer [data-test-count]')).not.toBeNull();

    rerender(<Sidebar>Nav</Sidebar>);
    expect(document.querySelector('.wu-sidebar-footer')).toBeNull();
  });

  test('a dismissible sidebar stays an inline nav above md', () => {
    render(<Sidebar dismissible open onDismiss={onDismiss} />);

    expect(document.querySelector(DRAWER)).toBeNull();
    expect(nav().closest('dialog'), 'not inside a dialog').toBeNull();
  });

  test('below md a non-dismissible sidebar stays inline', () => {
    narrow = true;
    render(<Sidebar open />);

    expect(document.querySelector(DRAWER)).toBeNull();
    expect(nav()).not.toBeNull();
  });

  test('below md a dismissible sidebar renders in a closed drawer dialog', () => {
    narrow = true;
    render(<Sidebar dismissible brandTitle="Kit" />);

    expect(drawer().tagName).toBe('DIALOG');
    expect(drawer().getAttribute('class')).toBe('wu-drawer inline-start sm animated');
    expect(drawer().getAttribute('aria-label')).toBe('Main');
    expect(drawer().hasAttribute('open')).toBe(false);
    expect(document.querySelector(`${DRAWER} > nav${NAV}`)!.getAttribute('class')).toBe('wu-sidebar');
    expect(document.querySelector(`${DRAWER} .wu-sidebar-header .wu-title`)!.textContent).toBe('Kit');
  });

  test('label names both the drawer and the nav', () => {
    narrow = true;
    render(<Sidebar dismissible label="Site" />);

    expect(drawer().getAttribute('aria-label')).toBe('Site');
    expect(nav().getAttribute('aria-label')).toBe('Site');
  });

  test('open opens and closes the drawer as a modal dialog', () => {
    narrow = true;
    const { rerender } = render(<Sidebar dismissible open={false} onDismiss={onDismiss} />);
    expect(drawer().hasAttribute('open')).toBe(false);

    rerender(<Sidebar dismissible open onDismiss={onDismiss} />);
    expect(drawer().open).toBe(true);
    expect(document.body.style.overflow, 'page scroll is locked').toBe('hidden');

    rerender(<Sidebar dismissible open={false} onDismiss={onDismiss} />);
    expect(drawer().hasAttribute('open')).toBe(false);
    expect(onDismiss, 'closing from open is not a dismiss').not.toHaveBeenCalled();
  });

  test('Escape reports a dismiss and the caller decides', () => {
    narrow = true;
    render(<Sidebar dismissible open onDismiss={onDismiss} />);

    expect(cancel(drawer())).toBe(false);

    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(drawer().open, 'it stays open until the caller closes it').toBe(true);
  });

  test('a backdrop click reports a dismiss, a click inside does not', () => {
    narrow = true;
    render(
      <Sidebar dismissible open onDismiss={onDismiss}>
        <button type="button" data-test-inside="">
          Units
        </button>
      </Sidebar>,
    );
    placeBox(drawer());

    backdropClick(document.querySelector('[data-test-inside]')!);
    backdropClick(drawer(), INSIDE);
    expect(onDismiss, 'a click inside is ignored').not.toHaveBeenCalled();

    backdropClick(drawer());
    expect(onDismiss, 'the backdrop click reported a dismiss').toHaveBeenCalledTimes(1);
  });

  test('a dismiss without onDismiss does not throw', () => {
    narrow = true;
    render(<Sidebar dismissible open />);

    cancel(drawer());
    expect(drawer().open).toBe(true);
  });

  test('the drawer has its own layer for overlays inside it', () => {
    narrow = true;
    const { services } = renderWithServices(
      <Sidebar dismissible open onDismiss={onDismiss}>
        <button type="button" data-test-inside="">
          Units
        </button>
      </Sidebar>,
    );

    const layer = drawer().querySelector(':scope > .wu-layer');
    expect(layer).not.toBeNull();
    expect(drawer().lastElementChild).toBe(layer);
    expect(services.layer.elementFor(document.querySelector('[data-test-inside]'))).toBe(layer);
  });

  test('crossing the md breakpoint switches between drawer and inline nav', () => {
    narrow = true;
    render(<Sidebar dismissible open brandTitle="Kit" />);
    expect(drawer().open).toBe(true);

    setNarrow(false);
    expect(document.querySelector(DRAWER), 'wide renders inline').toBeNull();
    expect(nav()).not.toBeNull();
    expect(document.body.style.overflow, 'the scroll lock is released').toBe('');

    setNarrow(true);
    expect(drawer().open, 'narrow renders the drawer again, open').toBe(true);
  });

  test('it stops listening to the media query when unmounted', () => {
    const { unmount } = render(<Sidebar />);
    expect(listeners).toHaveLength(1);

    unmount();
    expect(listeners).toHaveLength(0);
  });

  test('rest props land on the nav in both modes', () => {
    const { unmount } = render(<Sidebar className="custom" data-test-x="1" />);
    expect(nav().getAttribute('class')).toBe('wu-sidebar custom');
    expect(nav().getAttribute('data-test-x')).toBe('1');
    unmount();

    narrow = true;
    render(<Sidebar dismissible className="custom" data-test-x="2" />);
    const inner = document.querySelector(`${DRAWER} > ${NAV}`)!;
    expect(inner.classList.contains('custom')).toBe(true);
    expect(inner.getAttribute('data-test-x')).toBe('2');
    expect(drawer().classList.contains('custom')).toBe(false);
  });

  test('a ref reaches the nav in both modes', () => {
    const ref = createRef<HTMLElement>();
    const { unmount } = render(<Sidebar ref={ref} />);
    expect(ref.current).toBe(nav());
    unmount();

    narrow = true;
    render(<Sidebar dismissible ref={ref} />);
    expect(ref.current).toBe(document.querySelector(`${DRAWER} > ${NAV}`));
  });
});
