import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Divider } from '../src/components/divider';

const DIVIDER = '[data-test-wu-divider]';
const LABEL = '[data-test-wu-divider-label]';
const divider = () => document.querySelector<HTMLElement>(DIVIDER)!;

describe('Divider', () => {
  test('without a label it renders an hr with the kit class', () => {
    render(<Divider />);

    expect(divider().tagName).toBe('HR');
    expect(divider().className).toBe('wu-divider');
    expect(divider().hasAttribute('aria-orientation')).toBe(false);
    expect(document.querySelector(LABEL)).toBeNull();
  });

  test('dashed adds the kit dashed modifier both ways', () => {
    const { rerender } = render(<Divider dashed />);
    expect(divider().className).toBe('wu-divider dashed');

    rerender(<Divider dashed={false} />);
    expect(divider().className).toBe('wu-divider');
  });

  test('vertical sets aria-orientation on the hr both ways', () => {
    const { rerender } = render(<Divider vertical />);
    expect(divider().getAttribute('aria-orientation')).toBe('vertical');

    rerender(<Divider vertical={false} />);
    expect(divider().hasAttribute('aria-orientation')).toBe(false);
  });

  test('label renders a div with the label span and no whitespace around it', () => {
    render(<Divider label="or" />);

    expect(divider().tagName).toBe('DIV');
    expect(divider().className).toBe('wu-divider');
    expect(document.querySelector(`${DIVIDER} > span${LABEL}`)!.textContent).toBe('or');
    expect(divider().childNodes).toHaveLength(1);
  });

  test('dashed applies to a labeled divider too', () => {
    render(<Divider label="or" dashed />);

    expect(divider().className).toBe('wu-divider dashed');
  });

  test('children win over label', () => {
    render(
      <Divider label="Ignored">
        <b data-test-custom="">Today</b>
      </Divider>,
    );

    expect(divider().tagName).toBe('DIV');
    expect(document.querySelector(`${LABEL} [data-test-custom]`)!.textContent).toBe('Today');
    expect(document.querySelector(LABEL)!.textContent).toBe('Today');
  });

  test('false children fall back to the hr', () => {
    render(<Divider>{false}</Divider>);

    expect(divider().tagName).toBe('HR');
  });

  test('vertical has no effect on a labeled divider', () => {
    render(<Divider label="or" vertical />);

    expect(divider().hasAttribute('aria-orientation')).toBe(false);
  });

  test('rest props land on the hr', () => {
    render(<Divider className="extra" data-test-x="" />);

    expect(divider().className).toBe('wu-divider extra');
    expect(divider().hasAttribute('data-test-x')).toBe(true);
  });

  test('rest props land on the labeled div', () => {
    render(<Divider label="or" className="extra" data-test-x="" />);

    expect(divider().className).toBe('wu-divider extra');
    expect(divider().hasAttribute('data-test-x')).toBe(true);
    expect(document.querySelector(LABEL)!.hasAttribute('data-test-x')).toBe(false);
  });
});
