import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Badge } from '../src/components/badge';

const BADGE = '[data-test-wu-badge]';
const WRAP = '[data-test-wu-badge-wrap]';
const badge = () => document.querySelector<HTMLElement>(BADGE)!;

describe('Badge', () => {
  // jsdom has no layout, so the visual order check of the Ember test becomes the ltr isolation itself.
  test('a plain badge above max reads 99+ isolated left to right', () => {
    render(
      <div dir="rtl">
        <Badge value={120} max={99} />
      </div>,
    );

    expect(badge().textContent).toBe('99+');
    expect(document.querySelector(`${BADGE} bdi`)!.getAttribute('dir')).toBe('ltr');
    expect(document.querySelector(`${BADGE} bdi`)!.textContent).toBe('99+');
  });

  test('a plain badge at or under max and a text label are not wrapped', () => {
    render(
      <div dir="rtl">
        <Badge value={7} max={99} className="under" />
        <Badge text="جديد" max={99} className="label" />
      </div>,
    );

    expect(document.querySelector('.under')!.textContent).toBe('7');
    expect(document.querySelector('.under bdi')).toBeNull();
    expect(document.querySelector('.label')!.textContent).toBe('جديد');
    expect(document.querySelector('.label bdi')).toBeNull();
  });

  test('a count badge above max reads 99+ isolated left to right', () => {
    render(
      <div dir="rtl">
        <Badge count value={150} max={99} />
      </div>,
    );

    expect(badge().textContent).toBe('99+');
    expect(document.querySelector(`${BADGE} bdi`)!.getAttribute('dir')).toBe('ltr');
  });

  test('variant adds its role and secondary or unknown values stay neutral', () => {
    render(
      <>
        <Badge variant="success" text="Active" className="known" />
        <Badge variant="secondary" text="Draft" className="secondary-one" />
        <Badge variant="toString" text="Draft" className="unknown" />
      </>,
    );

    expect(document.querySelector('.known')!.className).toBe('wu-badge success known');
    expect(document.querySelector('.secondary-one')!.className).toBe('wu-badge secondary-one');
    expect(document.querySelector('.unknown')!.className).toBe('wu-badge unknown');
  });

  test('every role word adds its modifier', () => {
    for (const variant of ['brand', 'success', 'warning', 'danger', 'info']) {
      const { unmount } = render(<Badge variant={variant} text="T" />);
      expect(badge().className, `${variant} renders ${variant}`).toBe(`wu-badge ${variant}`);
      unmount();
    }
  });

  test('solid adds the solid modifier to the inline pill', () => {
    render(<Badge variant="brand" solid text="New" />);

    expect(badge().className).toBe('wu-badge brand solid');
  });

  test('isDot renders a dot with no value', () => {
    render(<Badge isDot variant="danger" value={4} />);

    expect(badge().className).toBe('wu-dot danger');
    expect(badge().textContent).toBe('');
  });

  test('a dot with an unknown variant is the neutral dot', () => {
    render(<Badge isDot variant="nope" />);

    expect(badge().className).toBe('wu-dot');
  });

  test('count badges are solid, danger when no variant is passed', () => {
    const { unmount } = render(<Badge count value={3} />);
    expect(badge().className).toBe('wu-badge solid danger');
    expect(document.querySelector(`${BADGE} bdi`)!.textContent).toBe('3');
    unmount();

    render(<Badge count variant="success" value={3} />);
    expect(badge().className).toBe('wu-badge solid success');
  });

  test('a count badge with an unknown variant has no role, and a count dot has no value', () => {
    const { unmount } = render(<Badge count variant="nope" value={3} />);
    expect(badge().className).toBe('wu-badge solid');
    unmount();

    render(<Badge count isDot value={3} />);
    expect(badge().className).toBe('wu-dot danger');
    expect(badge().textContent).toBe('');
  });

  test('children pin a danger corner bubble to the content', () => {
    render(
      <Badge value={3}>
        <button type="button" className="anchor">
          Inbox
        </button>
      </Badge>,
    );

    expect(document.querySelector(WRAP)!.className).toBe('wu-badge-host');
    expect(document.querySelector(`${WRAP} .anchor`)!.textContent).toBe('Inbox');
    const corner = document.querySelector(`${WRAP} ${BADGE}`)!;
    expect(corner.className).toBe('wu-badge solid danger corner');
    expect(corner.textContent).toBe('3');
    expect(corner.querySelector('bdi')!.getAttribute('dir')).toBe('ltr');
  });

  test('a corner dot renders with no value and is never hidden for lacking one', () => {
    render(
      <Badge isDot variant="brand">
        <button type="button">Inbox</button>
      </Badge>,
    );

    expect(badge().className).toBe('wu-dot brand corner');
    expect(badge().textContent).toBe('');
  });

  test('0 still displays, and a null or missing value hides the corner bubble', () => {
    const { unmount } = render(
      <Badge value={0}>
        <span>Inbox</span>
      </Badge>,
    );
    expect(badge().textContent).toBe('0');
    unmount();

    const second = render(
      <Badge value={null}>
        <span>Inbox</span>
      </Badge>,
    );
    expect(document.querySelector(BADGE)).toBeNull();
    second.unmount();

    render(
      <Badge>
        <span className="anchor">Inbox</span>
      </Badge>,
    );
    expect(document.querySelector(BADGE)).toBeNull();
    expect(document.querySelector(`${WRAP} .anchor`)).not.toBeNull();
  });

  test('hidden hides the corner bubble and keeps the content', () => {
    render(
      <Badge value={3} hidden>
        <span className="anchor">Inbox</span>
      </Badge>,
    );

    expect(document.querySelector(`${WRAP} .anchor`)).not.toBeNull();
    expect(document.querySelector(BADGE)).toBeNull();
  });

  test('hidden has no effect without children', () => {
    render(<Badge value={3} hidden />);

    expect(badge().textContent).toBe('3');
    expect(badge().hasAttribute('hidden')).toBe(false);
  });

  test('value wins over text, and text is the fallback', () => {
    const { unmount } = render(<Badge value="Value" text="Text" />);
    expect(badge().textContent).toBe('Value');
    unmount();

    render(<Badge value={null} text="Text" />);
    expect(badge().textContent).toBe('Text');
  });

  test('a text label above a numeric max is never capped', () => {
    render(<Badge text="New" max={1} />);

    expect(badge().textContent).toBe('New');
  });

  test('rest props land on the host with children, else on the badge', () => {
    const { unmount } = render(
      <Badge value={1} className="extra" data-test-x="">
        <span>Inbox</span>
      </Badge>,
    );
    expect(document.querySelector(WRAP)!.className).toBe('wu-badge-host extra');
    expect(document.querySelector(WRAP)!.hasAttribute('data-test-x')).toBe(true);
    expect(badge().hasAttribute('data-test-x')).toBe(false);
    unmount();

    render(<Badge text="T" className="extra" data-test-x="" />);
    expect(badge().className).toBe('wu-badge extra');
    expect(badge().hasAttribute('data-test-x')).toBe(true);
  });
});
