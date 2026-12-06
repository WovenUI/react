import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Text } from '../src/components/text';

const TEXT = '[data-test-wu-text]';
const text = () => document.querySelector<HTMLElement>(TEXT)!;

describe('Text', () => {
  test('renders text in a p with the kit text class', () => {
    render(<Text text="Hello" />);

    expect(text().tagName).toBe('P');
    expect(text().className).toBe('wu-text');
    expect(text().textContent).toBe('Hello');
  });

  test('children win over text', () => {
    render(
      <Text text="Ignored">
        <b data-test-own="">Body</b>
      </Text>,
    );

    expect(document.querySelector(`${TEXT} [data-test-own]`)!.textContent).toBe('Body');
    expect(text().textContent).not.toContain('Ignored');
  });

  test('tag span renders a span, with children too', () => {
    const { unmount } = render(<Text tag="span" text="Inline" />);
    expect(text().tagName).toBe('SPAN');
    expect(text().textContent).toBe('Inline');
    unmount();

    render(<Text tag="span">Block</Text>);
    expect(text().tagName).toBe('SPAN');
    expect(text().textContent).toBe('Block');
  });

  test('tag p and unknown tags render a p', () => {
    for (const tag of ['p', 'div', 'h1']) {
      const { unmount } = render(<Text tag={tag} text="T" />);
      expect(text().tagName, `${tag} renders p`).toBe('P');
      unmount();
    }
  });

  test('sizes map to kit and core classes', () => {
    const cases = { xs: 'text-xs', sm: 'sm', lg: 'lg', xl: 'text-xl' };
    for (const [size, cls] of Object.entries(cases)) {
      const { unmount } = render(<Text size={size} text="T" />);
      expect(text().className, `${size} renders ${cls}`).toBe(`wu-text ${cls}`);
      unmount();
    }
  });

  test('md and unknown sizes render the default text', () => {
    for (const size of ['md', 'huge', 'toString']) {
      const { unmount } = render(<Text size={size} text="T" />);
      expect(text().className, `${size} renders the default`).toBe('wu-text');
      unmount();
    }
  });

  test('muted adds muted', () => {
    const { rerender } = render(<Text muted text="T" />);
    expect(text().className).toBe('wu-text muted');

    rerender(<Text muted={false} text="T" />);
    expect(text().classList.contains('muted')).toBe(false);
  });

  test('subtle adds text-subtle', () => {
    const { rerender } = render(<Text subtle text="T" />);
    expect(text().className).toBe('wu-text text-subtle');

    rerender(<Text subtle={false} text="T" />);
    expect(text().classList.contains('text-subtle')).toBe(false);
  });

  test('variants map to core text color classes', () => {
    const cases = {
      brand: 'text-brand',
      secondary: 'text-gray',
      success: 'text-success',
      warning: 'text-warning',
      danger: 'text-danger',
      info: 'text-info',
    };
    for (const [variant, cls] of Object.entries(cases)) {
      const { unmount } = render(<Text variant={variant} text="T" />);
      expect(text().className, `${variant} renders ${cls}`).toBe(`wu-text ${cls}`);
      unmount();
    }
  });

  test('an unknown variant adds no color class', () => {
    render(<Text variant="primary" text="T" />);

    expect(text().className).toBe('wu-text');
  });

  test('known weights add font classes, unknown weights add none', () => {
    for (const weight of ['normal', 'medium', 'semibold', 'bold']) {
      const { unmount } = render(<Text weight={weight} text="T" />);
      expect(text().className, `${weight} renders font-${weight}`).toBe(`wu-text font-${weight}`);
      unmount();
    }
    render(<Text weight="heavy" text="T" />);
    expect(text().className).toBe('wu-text');
  });

  test('truncate adds truncate', () => {
    const { rerender } = render(<Text truncate text="T" />);
    expect(text().className).toBe('wu-text truncate');

    rerender(<Text truncate={false} text="T" />);
    expect(text().classList.contains('truncate')).toBe(false);
  });

  test('clamp 2 and 3 add line clamps, as number or string', () => {
    for (const clamp of [2, 3, '2']) {
      const { unmount } = render(<Text clamp={clamp} text="T" />);
      expect(text().className, `clamp ${clamp}`).toBe(`wu-text truncate-${clamp}`);
      unmount();
    }
  });

  test('other clamp values add nothing', () => {
    for (const clamp of [1, 4, 'many']) {
      const { unmount } = render(<Text clamp={clamp} text="T" />);
      expect(text().className, `clamp ${clamp} is ignored`).toBe('wu-text');
      unmount();
    }
  });

  test('all modifiers combine in a fixed order', () => {
    render(<Text size="lg" muted subtle variant="danger" weight="bold" truncate clamp={3} text="T" />);

    expect(text().className).toBe('wu-text lg muted text-subtle text-danger font-bold truncate truncate-3');
  });

  test('rest props land on the element in both tags', () => {
    render(
      <>
        <Text text="T" className="extra" data-test-x="p" />
        <Text tag="span" text="T" className="extra" data-test-x="span" />
      </>,
    );

    for (const tag of ['p', 'span']) {
      expect(document.querySelector(`${tag}${TEXT}[data-test-x="${tag}"]`)!.className).toBe('wu-text extra');
    }
  });
});
