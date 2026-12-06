import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Title } from '../src/components/title';

const TITLE = '[data-test-wu-title]';
const title = () => document.querySelector<HTMLElement>(TITLE)!;

describe('Title', () => {
  test('renders text in an h2 with the lg kit size by default', () => {
    render(<Title text="Leases" />);

    expect(title().tagName).toBe('H2');
    expect(title().className).toBe('wu-title lg');
    expect(title().textContent).toBe('Leases');
  });

  test('children win over text', () => {
    render(
      <Title text="Ignored">
        <b data-test-own="">Own</b>
      </Title>,
    );

    expect(document.querySelector(`${TITLE} [data-test-own]`)!.textContent).toBe('Own');
    expect(title().textContent).not.toContain('Ignored');
  });

  test('tag renders every heading level, with text and with children', () => {
    for (const tag of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']) {
      const first = render(<Title tag={tag} text="T" />);
      expect(title().tagName, `${tag} with text`).toBe(tag.toUpperCase());
      expect(title().textContent).toBe('T');
      first.unmount();

      const second = render(<Title tag={tag}>B</Title>);
      expect(title().tagName, `${tag} with children`).toBe(tag.toUpperCase());
      expect(title().textContent).toBe('B');
      second.unmount();
    }
  });

  test('an unknown tag renders an h2', () => {
    for (const tag of ['p', 'h7', 'div']) {
      const { unmount } = render(<Title tag={tag} text="T" />);
      expect(title().tagName, `${tag} renders h2`).toBe('H2');
      unmount();
    }
  });

  test('sizes map onto kit sizes by rendered font size', () => {
    const cases = {
      xs: 'wu-title sm',
      sm: 'wu-title sm',
      md: 'wu-title sm',
      lg: 'wu-title sm',
      xl: 'wu-title',
      '2xl': 'wu-title lg',
      '3xl': 'wu-title xl',
    };
    for (const [size, classes] of Object.entries(cases)) {
      const { unmount } = render(<Title size={size} text="T" />);
      expect(title().className, `${size} renders ${classes}`).toBe(classes);
      unmount();
    }
  });

  test('an unknown size renders the default lg', () => {
    for (const size of ['huge', 'toString']) {
      const { unmount } = render(<Title size={size} text="T" />);
      expect(title().className).toBe('wu-title lg');
      unmount();
    }
  });

  test('known weights add font classes, unknown weights add none', () => {
    for (const weight of ['normal', 'medium', 'semibold', 'bold']) {
      const { unmount } = render(<Title size="xl" weight={weight} text="T" />);
      expect(title().className, `${weight} renders font-${weight}`).toBe(`wu-title font-${weight}`);
      unmount();
    }
    render(<Title size="xl" weight="black" text="T" />);
    expect(title().className).toBe('wu-title');
  });

  test('truncate adds truncate, both ways', () => {
    const { rerender } = render(<Title truncate text="T" />);
    expect(title().className).toBe('wu-title lg truncate');

    rerender(<Title truncate={false} text="T" />);
    expect(title().classList.contains('truncate')).toBe(false);
  });

  test('size, weight and truncate combine in a fixed order', () => {
    render(<Title size="3xl" weight="bold" truncate text="T" />);

    expect(title().className).toBe('wu-title xl font-bold truncate');
  });

  test('rest props land on the heading for every tag', () => {
    for (const tag of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']) {
      const { unmount } = render(<Title tag={tag} text="T" className="extra" data-test-x="" />);
      expect(title().className, `${tag} takes the class`).toBe('wu-title lg extra');
      expect(title().hasAttribute('data-test-x')).toBe(true);
      unmount();
    }
  });
});
