import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Skeleton } from '../src/components/skeleton';

const SKELETON = '[data-test-wu-skeleton]';
const GROUP = '[data-test-wu-skeleton-group]';
const skeleton = () => document.querySelector<HTMLElement>(SKELETON)!;
const width = () => skeleton().style.getPropertyValue('--wu-skeleton--Width');

describe('Skeleton', () => {
  test('with no props it renders the animated kit default block', () => {
    render(<Skeleton />);

    expect(document.querySelectorAll(SKELETON)).toHaveLength(1);
    expect(skeleton().className).toBe('wu-skeleton animated');
    expect(skeleton().hasAttribute('style')).toBe(false);
    expect(document.querySelector(GROUP)).toBeNull();
  });

  test('every skeleton is hidden from assistive technology', () => {
    render(<Skeleton />);

    expect(skeleton().getAttribute('aria-hidden')).toBe('true');
  });

  test('shape text and title render the kit text shape', () => {
    for (const shape of ['text', 'title']) {
      const { unmount } = render(<Skeleton shape={shape} />);
      expect(skeleton().className, `${shape} renders text`).toBe('wu-skeleton text animated');
      unmount();
    }
  });

  test('shape circle renders the kit circle shape', () => {
    render(<Skeleton shape="circle" />);

    expect(skeleton().className).toBe('wu-skeleton circle animated');
  });

  test('shape rect and unknown shapes render the default block', () => {
    for (const shape of ['rect', 'triangle', 'toString']) {
      const { unmount } = render(<Skeleton shape={shape} />);
      expect(skeleton().className, `${shape} renders the default`).toBe('wu-skeleton animated');
      unmount();
    }
  });

  test('width sets the width custom property as a percentage', () => {
    const cases = { 25: '25%', 50: '50%', 75: '75%', full: '100%' };
    for (const [key, percent] of Object.entries(cases)) {
      const { unmount } = render(<Skeleton width={key} />);
      expect(width(), `${key} renders ${percent}`).toBe(percent);
      unmount();
    }
  });

  test('width as a number works like the string key', () => {
    render(<Skeleton width={50} />);

    expect(width()).toBe('50%');
  });

  test('an unknown width sets no style', () => {
    render(<Skeleton width="33" />);

    expect(skeleton().hasAttribute('style')).toBe(false);
  });

  test('lines above 1 renders that many text lines in a hidden group', () => {
    render(<Skeleton lines={3} />);

    expect(document.querySelectorAll(GROUP)).toHaveLength(1);
    expect(document.querySelector(GROUP)!.getAttribute('aria-hidden')).toBe('true');
    const lines = document.querySelectorAll(`${GROUP} ${SKELETON}`);
    expect(lines).toHaveLength(3);
    for (const line of lines) expect(line.className).toBe('wu-skeleton text animated');
  });

  test('lines as a string still counts', () => {
    render(<Skeleton lines="2" />);

    expect(document.querySelectorAll(`${GROUP} ${SKELETON}`)).toHaveLength(2);
  });

  test('lines of 1 renders a single skeleton, no group', () => {
    render(<Skeleton lines={1} shape="circle" />);

    expect(document.querySelector(GROUP)).toBeNull();
    expect(document.querySelectorAll(SKELETON)).toHaveLength(1);
    expect(skeleton().classList.contains('circle')).toBe(true);
  });

  test('width and shape are ignored on the lines of a group', () => {
    render(<Skeleton lines={2} width="50" shape="circle" />);

    expect(document.querySelector(`${GROUP} ${SKELETON}[style]`)).toBeNull();
    expect(document.querySelector(`${GROUP} .circle`)).toBeNull();
  });

  test('rest props land on the single skeleton', () => {
    render(<Skeleton className="extra" data-test-x="" />);

    expect(skeleton().className).toBe('wu-skeleton animated extra');
    expect(skeleton().hasAttribute('data-test-x')).toBe(true);
  });

  test('rest props land on the group with lines above 1', () => {
    render(<Skeleton lines={2} className="extra" data-test-x="" />);

    expect(document.querySelector(GROUP)!.className).toBe('extra');
    expect(document.querySelector(GROUP)!.hasAttribute('data-test-x')).toBe(true);
    expect(document.querySelector(`${SKELETON}.extra`)).toBeNull();
  });
});
