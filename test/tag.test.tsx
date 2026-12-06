import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Tag } from '../src/components/tag';

const TAG = '[data-test-wu-tag]';
const REMOVE = '[data-test-wu-tag-remove]';
const tag = () => document.querySelector<HTMLElement>(TAG)!;
const remove = () => document.querySelector<HTMLButtonElement>(REMOVE)!;

describe('Tag', () => {
  test('text renders inside a span with the kit tag class', () => {
    render(<Tag text="Paid" />);

    expect(tag().tagName).toBe('SPAN');
    expect(tag().className).toBe('wu-tag');
    expect(tag().textContent).toBe('Paid');
  });

  test('children win over text', () => {
    render(
      <Tag text="Ignored">
        <b data-test-own="">Rent</b>
      </Tag>,
    );

    expect(document.querySelector(`${TAG} [data-test-own]`)!.textContent).toBe('Rent');
    expect(tag().textContent).not.toContain('Ignored');
  });

  test('variants map to kit modifiers', () => {
    const cases = { brand: 'brand', secondary: 'gray', success: 'success', warning: 'warning', danger: 'danger', info: 'info' };
    for (const [variant, modifier] of Object.entries(cases)) {
      const { unmount } = render(<Tag variant={variant} text="T" />);
      expect(tag().className, `${variant} renders ${modifier}`).toBe(`wu-tag ${modifier}`);
      unmount();
    }
  });

  test('an unknown variant renders the default tag', () => {
    for (const variant of ['primary', 'toString']) {
      const { unmount } = render(<Tag variant={variant} text="T" />);
      expect(tag().className).toBe('wu-tag');
      unmount();
    }
  });

  test('no remove button unless closable', () => {
    render(<Tag text="T" />);

    expect(document.querySelector(REMOVE)).toBeNull();
  });

  test('closable renders the kit remove button', () => {
    render(<Tag closable text="Rent" />);

    expect(remove().className).toBe('wu-tag-remove');
    expect(remove().getAttribute('type')).toBe('button');
    expect(remove().disabled).toBe(false);
  });

  test('the remove button is named after text', () => {
    render(<Tag closable text="Rent" />);

    expect(remove().getAttribute('aria-label')).toBe('Remove Rent');
  });

  test('without text the remove button reads Remove tag', () => {
    render(<Tag closable>Rent</Tag>);

    expect(remove().getAttribute('aria-label')).toBe('Remove tag');
  });

  test('removeLabel wins over the generated name', () => {
    render(<Tag closable text="Rent" removeLabel="Clear filter" />);

    expect(remove().getAttribute('aria-label')).toBe('Clear filter');
  });

  test('clicking remove calls onClose with the click event', () => {
    const onClose = vi.fn();
    render(<Tag closable text="Rent" onClose={onClose} />);

    fireEvent.click(remove());

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose.mock.calls[0]![0].type).toBe('click');
    expect(onClose.mock.calls[0]![0].target).toBe(remove());
  });

  test('clicking remove without onClose does not throw', () => {
    render(<Tag closable text="Rent" />);

    fireEvent.click(remove());

    expect(tag()).not.toBeNull();
  });

  test('disabled disables the remove button and blocks onClose', () => {
    const onClose = vi.fn();
    render(<Tag closable disabled text="Rent" onClose={onClose} />);

    expect(remove().disabled).toBe(true);
    fireEvent.click(remove());
    expect(onClose).not.toHaveBeenCalled();
  });

  test('rest props land on the span', () => {
    render(<Tag text="T" className="extra" data-test-x="" />);

    expect(tag().className).toBe('wu-tag extra');
    expect(tag().hasAttribute('data-test-x')).toBe(true);
  });

  test('a ref reaches the span', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Tag text="T" ref={ref} />);

    expect(ref.current).toBe(tag());
  });
});
