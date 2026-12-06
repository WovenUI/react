import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Button } from '../src/components/button';
import { isBefore, labelNode } from './helpers';

const ICON = '[data-test-wu-button-icon]';
const button = () => document.querySelector<HTMLElement>('[data-test-wu-button]')!;
const icons = () => document.querySelectorAll(ICON);

describe('Button', () => {
  test('text renders the label when invoked self-closing', () => {
    render(<Button variant="secondary" text="AI: off" />);

    expect(button().tagName).toBe('BUTTON');
    expect(button().textContent).toBe('AI: off');
  });

  test('children render the label', () => {
    render(<Button variant="brand">Send</Button>);

    expect(button().textContent).toBe('Send');
  });

  test('variants map to CSS kit modifiers', () => {
    const cases = [
      ['brand', 'brand'],
      ['danger', 'danger'],
      ['secondary', 'subtle'],
      ['subtle', 'subtle'],
      ['ghost', 'quiet'],
      ['link', 'link'],
    ];
    for (const [variant, modifier] of cases) {
      const { unmount } = render(<Button variant={variant} text="Go" />);
      expect(button().className, `${variant} renders ${modifier}`).toBe(`wu-btn ${modifier}`);
      unmount();
    }
  });

  test('success, warning, info and unknown variants render no modifier', () => {
    for (const variant of ['success', 'warning', 'info', 'primary', 'toString']) {
      const { unmount } = render(<Button variant={variant} text="Go" />);
      expect(button().className, `${variant} renders the default button`).toBe('wu-btn');
      unmount();
    }
  });

  test('sizes fold into sm and lg', () => {
    const cases = { xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' };
    for (const [size, modifier] of Object.entries(cases)) {
      const { unmount } = render(<Button size={size} text="Go" />);
      expect(button().className, `${size} renders ${modifier}`).toBe(`wu-btn ${modifier}`);
      unmount();
    }
    render(<Button size="md" text="Go" />);
    expect(button().className, 'md is the default').toBe('wu-btn');
  });

  test('subtle adds subtle alongside the variant class, once', () => {
    const { unmount } = render(<Button variant="danger" subtle icon="trash" />);
    expect(button().className).toBe('wu-btn danger subtle');
    unmount();

    render(<Button variant="subtle" subtle text="Go" />);
    expect(button().className).toBe('wu-btn subtle');
  });

  test('shapes map to icon and round', () => {
    const { unmount } = render(<Button shape="square" icon="trash" aria-label="Delete" />);
    expect(button().className).toBe('wu-btn icon');
    unmount();

    render(<Button shape="circle" icon="x" aria-label="Close" />);
    expect(button().className).toBe('wu-btn icon round');
  });

  test('state lives in attributes, not classes', () => {
    const { rerender } = render(<Button active text="Week" />);
    expect(button().getAttribute('aria-pressed')).toBe('true');

    rerender(<Button active={false} text="Day" />);
    expect(button().getAttribute('aria-pressed')).toBe('false');

    rerender(<Button text="Plain" />);
    expect(button().hasAttribute('aria-pressed')).toBe(false);
    expect(button().hasAttribute('aria-busy')).toBe(false);

    rerender(<Button loading text="Saving" />);
    expect(button().getAttribute('aria-busy')).toBe('true');
    expect((button() as HTMLButtonElement).disabled, 'loading keeps the button disabled').toBe(true);
  });

  test('an icon-only self-closing button renders only the icon', () => {
    render(<Button variant="secondary" icon="trash" />);

    expect(icons()).toHaveLength(1);
    expect(button().textContent).toBe('');
  });

  test('icon with a phosphor name renders Icon inside the icon span', () => {
    render(<Button icon="trash" text="Delete" />);

    expect(document.querySelector(`${ICON} i.ph.ph-trash`)).not.toBeNull();
    expect(button().textContent).toBe('Delete');
  });

  test('icon with a glyph renders the raw character', () => {
    render(<Button icon="★" text="Star" />);

    expect(document.querySelector(ICON)!.textContent).toBe('★');
    expect(document.querySelector(`${ICON} i`)).toBeNull();
  });

  test('a disabled button still renders its label', () => {
    render(<Button text="AI: off" disabled data-test-ai="" />);

    const el = document.querySelector<HTMLButtonElement>('[data-test-ai]')!;
    expect(el.disabled).toBe(true);
    expect(el.textContent).toBe('AI: off');
  });

  test('href renders an anchor sharing the same innards', () => {
    render(<Button href="/x" icon="eye" text="View" />);

    expect(button().tagName).toBe('A');
    expect(button().className).toBe('wu-btn');
    expect(button().textContent).toBe('View');
    expect(document.querySelector(`a.wu-btn ${ICON} i.ph.ph-eye`)).not.toBeNull();
  });

  test('a disabled anchor carries aria-disabled', () => {
    render(<Button href="/x" disabled text="View" />);

    expect(button().getAttribute('aria-disabled')).toBe('true');
  });

  test('an anchor carries the test hook, and a disabled one leaves the tab order and does not navigate', () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button href="#wu-nav-target" text="View" onClick={onClick} />);
    expect(button().hasAttribute('tabindex')).toBe(false);
    expect(button().hasAttribute('aria-disabled')).toBe(false);
    expect(fireEvent.click(button()), 'a live link navigates').toBe(true);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(<Button href="#wu-nav-target" disabled text="View" onClick={onClick} />);
    expect(button().getAttribute('tabindex')).toBe('-1');
    expect(fireEvent.click(button()), 'the click is canceled').toBe(false);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('a loading anchor is busy and disabled', () => {
    render(<Button href="/x" loading text="Busy" />);

    expect(button().getAttribute('aria-busy')).toBe('true');
    expect(button().getAttribute('aria-disabled')).toBe('true');
  });

  test('a loading button shows the spinner even with the icon at the end', () => {
    render(<Button icon="eye" iconPosition="end" loading text="Save" />);

    expect(icons()).toHaveLength(1);
    expect(icons()[0]!.classList.contains('wu-spinner')).toBe(true);
  });

  test('shape drops the label entirely', () => {
    render(<Button shape="square" icon="trash" text="Delete" />);

    expect(icons()).toHaveLength(1);
    expect(button().textContent).toBe('');
  });

  // button-inner: the shared body of the button and anchor modes.
  test('button-inner: no icon span without icon or loading', () => {
    render(<Button text="Save" />);

    expect(icons()).toHaveLength(0);
    expect(button().textContent).toBe('Save');
  });

  test('button-inner: a start icon is a hidden span before the label', () => {
    render(<Button icon="eye" text="View" />);

    const icon = button().querySelector(ICON)!;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.classList.contains('wu-spinner')).toBe(false);
    expect(icon.querySelector('i.ph.ph-eye')).not.toBeNull();
    expect(isBefore(icon, labelNode(button(), 'View')), 'icon comes first').toBe(true);
  });

  test('button-inner: iconPosition start matches the default', () => {
    render(<Button icon="eye" iconPosition="start" text="View" />);

    expect(isBefore(button().querySelector(ICON), labelNode(button(), 'View'))).toBe(true);
  });

  test('button-inner: iconPosition end puts the icon after the label', () => {
    render(<Button icon="arrow-right" iconPosition="end" text="Next" />);

    const icon = button().querySelector(ICON)!;
    expect(icons()).toHaveLength(1);
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.querySelector('i.ph.ph-arrow-right')).not.toBeNull();
    expect(isBefore(labelNode(button(), 'Next'), icon), 'icon comes last').toBe(true);
  });

  test('button-inner: a glyph at the end renders the raw character', () => {
    render(<Button icon="»" iconPosition="end" text="Next" />);

    expect(document.querySelector(ICON)!.textContent).toBe('»');
    expect(document.querySelector(`${ICON} i`)).toBeNull();
    expect(isBefore(labelNode(button(), 'Next'), button().querySelector(ICON))).toBe(true);
  });

  test('button-inner: a node passed as icon is the icon block and fills the start span', () => {
    render(<Button icon={<b data-test-own-icon="">*</b>} text="View" />);

    expect(icons()).toHaveLength(1);
    expect(document.querySelector(`${ICON}[aria-hidden="true"] [data-test-own-icon]`)).not.toBeNull();
    expect(document.querySelector(`${ICON} i`)).toBeNull();
    expect(isBefore(button().querySelector(ICON), labelNode(button(), 'View'))).toBe(true);
  });

  test('button-inner: the icon block renders at the end with iconPosition end', () => {
    render(<Button iconPosition="end" text="Next" icon={<b data-test-own-icon="">*</b>} />);

    expect(icons()).toHaveLength(1);
    expect(document.querySelector(`${ICON} [data-test-own-icon]`)).not.toBeNull();
    expect(isBefore(labelNode(button(), 'Next'), button().querySelector(ICON))).toBe(true);
  });

  test('button-inner: a boolean icon from a condition renders no icon', () => {
    render(<Button icon={false} text="Plain" />);

    expect(icons()).toHaveLength(0);
  });

  test('button-inner: loading shows the small kit spinner at the start, even with no icon', () => {
    render(<Button loading text="Saving" />);

    const icon = button().querySelector(ICON)!;
    expect(icon.getAttribute('class')).toBe('wu-spinner sm');
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.textContent).toBe('');
    expect(isBefore(icon, labelNode(button(), 'Saving'))).toBe(true);
  });

  test('button-inner: loading replaces the icon block with the spinner', () => {
    render(<Button loading iconPosition="end" text="Saving" icon={<b data-test-own-icon="">*</b>} />);

    expect(icons()).toHaveLength(1);
    expect(icons()[0]!.classList.contains('wu-spinner')).toBe(true);
    expect(document.querySelector('[data-test-own-icon]')).toBeNull();
    expect(isBefore(button().querySelector(ICON), labelNode(button(), 'Saving')), 'spinner moves to the start').toBe(true);
  });

  test('button-inner: children win over text', () => {
    render(
      <Button text="Ignored">
        <em data-test-own-label="">Mine</em>
      </Button>,
    );

    expect(document.querySelector('[data-test-wu-button] [data-test-own-label]')!.textContent).toBe('Mine');
    expect(button().textContent).not.toContain('Ignored');
  });

  test('button-inner: false children fall back to text', () => {
    render(<Button text="Fallback">{false}</Button>);

    expect(button().textContent).toBe('Fallback');
  });

  test('button-inner: an icon-only shape drops the children and keeps the icon block', () => {
    render(
      <Button shape="circle" aria-label="Star" icon={<b data-test-own-icon="">*</b>}>
        <em data-test-own-label="">Hidden</em>
      </Button>,
    );

    expect(document.querySelector('[data-test-own-label]')).toBeNull();
    expect(document.querySelector(`${ICON} [data-test-own-icon]`)).not.toBeNull();
  });

  test('button-inner: the anchor mode renders the same start, end and loading branches', () => {
    render(
      <>
        <Button href="/a" icon="eye" text="Start" data-test-mode="start" />
        <Button href="/b" icon="★" iconPosition="end" text="End" data-test-mode="end" />
        <Button href="/c" loading text="Busy" data-test-mode="busy" />
      </>,
    );

    const start = document.querySelector('[data-test-mode="start"]')!;
    const end = document.querySelector('[data-test-mode="end"]')!;
    expect(start.querySelector(`${ICON} i.ph.ph-eye`)).not.toBeNull();
    expect(isBefore(start.querySelector(ICON), labelNode(start, 'Start'))).toBe(true);
    expect(end.querySelector(ICON)!.textContent).toBe('★');
    expect(isBefore(labelNode(end, 'End'), end.querySelector(ICON))).toBe(true);
    expect(document.querySelector(`a[data-test-mode="busy"] ${ICON}`)!.getAttribute('class')).toBe('wu-spinner sm');
  });

  test('block adds the w-full utility', () => {
    render(<Button block text="Continue" />);

    expect(button().classList.contains('w-full')).toBe(true);
  });

  test('type sets the native type and defaults to button', () => {
    render(
      <>
        <Button type="submit" text="Save" data-test-kind="submit" />
        <Button text="Cancel" data-test-kind="plain" />
      </>,
    );

    expect(document.querySelector('[data-test-kind="submit"]')!.getAttribute('type')).toBe('submit');
    expect(document.querySelector('[data-test-kind="plain"]')!.getAttribute('type')).toBe('button');
  });

  test('onClick receives the click event; a disabled button is not clickable', () => {
    const onClick = vi.fn();
    render(
      <>
        <Button text="Go" onClick={onClick} data-test-kind="live" />
        <Button text="Stop" disabled onClick={onClick} data-test-kind="off" />
      </>,
    );

    fireEvent.click(document.querySelector('[data-test-kind="live"]')!);
    fireEvent.click(document.querySelector('[data-test-kind="off"]')!);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0]![0].type).toBe('click');
    expect(document.querySelector<HTMLButtonElement>('[data-test-kind="off"]')!.disabled).toBe(true);
  });

  test('rest props land on the button and className is appended to the kit classes', () => {
    render(<Button variant="brand" text="Go" className="extra" id="go" title="Go now" />);

    expect(screen.getByRole('button').className).toBe('wu-btn brand extra');
    expect(button().id).toBe('go');
    expect(button().title).toBe('Go now');
  });

  test('a ref reaches the rendered button or anchor', () => {
    const ref = createRef<HTMLButtonElement | HTMLAnchorElement>();
    const { rerender } = render(<Button text="Go" ref={ref} />);
    expect(ref.current).toBe(button());
    expect(ref.current!.tagName).toBe('BUTTON');

    rerender(<Button href="/contacts/7" text="Open" ref={ref} />);
    expect(ref.current).toBe(document.querySelector('a[data-test-wu-button]'));
  });
});
