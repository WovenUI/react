import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test } from 'vitest';
import { Toggle } from '../src/components/toggle';

const TOGGLE = '[data-test-wu-toggle]';
const INPUT = '[data-test-wu-toggle-input]';
const root = () => document.querySelector<HTMLLabelElement>(TOGGLE)!;
const input = () => document.querySelector<HTMLInputElement>(INPUT)!;

describe('Toggle', () => {
  test('renders a label holding a switch checkbox', () => {
    render(<Toggle aria-label="On" />);

    expect(root().tagName).toBe('LABEL');
    expect(root().getAttribute('class')).toBe('wu-toggle');
    expect(document.querySelector(`${TOGGLE} ${INPUT}`)!.getAttribute('type')).toBe('checkbox');
    expect(input().getAttribute('role')).toBe('switch');
    expect(input().className).toBe('wu-toggle-input');
  });

  test('no aria-checked: the native checked state carries it', () => {
    render(<Toggle checked onChange={() => {}} />);

    expect(input().hasAttribute('aria-checked')).toBe(false);
  });

  test('sizes fold into sm and lg on the label', () => {
    for (const [size, modifier] of Object.entries({ xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' })) {
      const { unmount } = render(<Toggle size={size} />);
      expect(root().getAttribute('class'), `${size} renders ${modifier}`).toBe(`wu-toggle ${modifier}`);
      unmount();
    }
  });

  test('md and unknown sizes render the default toggle', () => {
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<Toggle size={size} />);
      expect(root().getAttribute('class'), `${size} renders the default`).toBe('wu-toggle');
      unmount();
    }
  });

  test('checked sets the checked state, both ways', () => {
    const { rerender } = render(<Toggle checked onChange={() => {}} />);
    expect(input().checked).toBe(true);

    rerender(<Toggle checked={false} onChange={() => {}} />);
    expect(input().checked).toBe(false);
  });

  test('disabled disables the input, both ways', () => {
    const { rerender } = render(<Toggle disabled />);
    expect(input().disabled).toBe(true);

    rerender(<Toggle disabled={false} />);
    expect(input().disabled).toBe(false);
  });

  test('clicking calls onChange with the new checked state and the event', () => {
    const calls: Array<[boolean, string]> = [];
    render(<Toggle onChange={(checked, event) => calls.push([checked, event.type])} />);

    fireEvent.click(input());
    fireEvent.click(input());

    expect(calls).toEqual([
      [true, 'change'],
      [false, 'change'],
    ]);
  });

  test('clicking without onChange does not throw', () => {
    render(<Toggle />);

    fireEvent.click(input());

    expect(input().checked).toBe(true);
  });

  test('status error sets data-wu-status and aria-invalid on the input', () => {
    render(<Toggle status="error" />);

    expect(input().getAttribute('data-wu-status')).toBe('error');
    expect(input().getAttribute('aria-invalid')).toBe('true');
  });

  test('status warning and success set data-wu-status without aria-invalid', () => {
    for (const status of ['warning', 'success']) {
      const { unmount } = render(<Toggle status={status} />);
      expect(input().getAttribute('data-wu-status')).toBe(status);
      expect(input().hasAttribute('aria-invalid')).toBe(false);
      unmount();
    }
  });

  test('no status attributes by default or for an unknown status', () => {
    const { unmount } = render(<Toggle />);
    expect(input().hasAttribute('data-wu-status')).toBe(false);
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    unmount();

    render(<Toggle status="nonsense" />);
    expect(input().hasAttribute('data-wu-status')).toBe(false);
  });

  test('invalid aliases error and valid aliases success', () => {
    const { unmount } = render(<Toggle invalid />);
    expect(input().getAttribute('data-wu-status')).toBe('error');
    expect(input().getAttribute('aria-invalid')).toBe('true');
    unmount();

    render(<Toggle valid />);
    expect(input().getAttribute('data-wu-status')).toBe('success');
    expect(input().hasAttribute('aria-invalid')).toBe(false);
  });

  test('describedBy reaches aria-describedby', () => {
    const { unmount } = render(<Toggle describedBy="hint-1" />);
    expect(input().getAttribute('aria-describedby')).toBe('hint-1');
    unmount();

    render(<Toggle />);
    expect(input().hasAttribute('aria-describedby')).toBe(false);
  });

  test('required sets aria-required, both ways', () => {
    const { rerender } = render(<Toggle required />);
    expect(input().getAttribute('aria-required')).toBe('true');

    rerender(<Toggle required={false} />);
    expect(input().hasAttribute('aria-required')).toBe(false);
  });

  test('children render the kit label part, absent without them', () => {
    const { unmount } = render(<Toggle>Autopay</Toggle>);
    expect(document.querySelector(`${TOGGLE} .wu-toggle-label`)!.textContent).toBe('Autopay');
    unmount();

    render(<Toggle aria-label="On" />);
    expect(document.querySelector('.wu-toggle-label')).toBeNull();
  });

  test('clicking the label text toggles the switch', () => {
    const calls: boolean[] = [];
    render(<Toggle onChange={(checked) => calls.push(checked)}>Autopay</Toggle>);

    fireEvent.click(document.querySelector('.wu-toggle-label')!);

    expect(calls).toEqual([true]);
  });

  test('rest props land on the label, not the input', () => {
    render(<Toggle className="extra" data-test-x="" />);

    expect(root().className).toBe('wu-toggle extra');
    expect(root().hasAttribute('data-test-x')).toBe(true);
    expect(input().hasAttribute('data-test-x')).toBe(false);
  });

  test('a ref reaches the wu-toggle label, not the input', () => {
    const ref = createRef<HTMLLabelElement>();
    render(<Toggle ref={ref} />);

    expect(ref.current).toBe(root());
  });

  test('aria-label and aria-labelledby go to the input', () => {
    render(<Toggle aria-label="Autopay" aria-labelledby="autopay-label" />);

    expect(input().getAttribute('aria-label')).toBe('Autopay');
    expect(input().getAttribute('aria-labelledby')).toBe('autopay-label');
    expect(root().hasAttribute('aria-label')).toBe(false);
    expect(root().hasAttribute('aria-labelledby')).toBe(false);
  });
});
