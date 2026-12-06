import { render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { Icon } from '../src/components/icon';

const icon = () => document.querySelector<HTMLElement>('[data-test-wu-icon]')!;

describe('Icon', () => {
  test('icon renders the phosphor classes and names the icon', () => {
    render(<Icon icon="trash" />);

    expect(icon().tagName).toBe('I');
    expect(icon().getAttribute('class')).toBe('ph ph-trash');
    expect(icon().getAttribute('role')).toBe('img');
    expect(icon().getAttribute('aria-label')).toBe('trash');
  });

  test('size and color default to 1em and currentColor', () => {
    render(<Icon icon="trash" />);

    expect(icon().style.fontSize).toBe('1em');
    expect(icon().style.color.toLowerCase()).toBe('currentcolor');
  });

  test('size and color land in the inline style', () => {
    render(<Icon icon="trash" size="24px" color="red" />);

    expect(icon().style.fontSize).toBe('24px');
    expect(icon().style.color).toBe('red');
  });

  test('icons named left or right flip in RTL by default', () => {
    for (const name of ['caret-left', 'arrow-right', 'left', 'arrow-left-up']) {
      const { unmount } = render(<Icon icon={name} />);
      expect(icon().getAttribute('class'), `${name} flips`).toBe(`ph ph-${name} flip-rtl`);
      unmount();
    }
  });

  test('names that only contain left or right as part of a word do not flip', () => {
    for (const name of ['copyright', 'leftover', 'house']) {
      const { unmount } = render(<Icon icon={name} />);
      expect(icon().getAttribute('class'), `${name} does not flip`).toBe(`ph ph-${name}`);
      unmount();
    }
  });

  test('flip overrides the name both ways', () => {
    const { rerender } = render(<Icon icon="caret-left" flip={false} />);
    expect(icon().getAttribute('class')).toBe('ph ph-caret-left');

    rerender(<Icon icon="paper-plane" flip />);
    expect(icon().getAttribute('class')).toBe('ph ph-paper-plane flip-rtl');
  });

  test('without an icon name it never flips', () => {
    render(<Icon aria-label="Blank" />);
    expect(icon().classList.contains('flip-rtl')).toBe(false);
  });

  test('rest props land on the icon and can replace the label', () => {
    render(<Icon icon="trash" className="extra" aria-label="Delete" data-test-x="" />);

    expect(icon().getAttribute('class')).toBe('ph ph-trash extra');
    expect(icon().hasAttribute('data-test-x')).toBe(true);
    expect(icon().getAttribute('aria-label')).toBe('Delete');
  });

  test('renders on the server with no client code', () => {
    expect(renderToStaticMarkup(<Icon icon="house" aria-hidden />)).toBe(
      '<i style="font-size:1em;color:currentColor" role="img" aria-label="house" data-test-wu-icon="" aria-hidden="true" class="ph ph-house"></i>',
    );
  });
});
