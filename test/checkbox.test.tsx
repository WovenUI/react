import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Checkbox } from '../src/components/checkbox';

const ROOT = '[data-test-wu-checkbox]';
const INPUT = '[data-test-wu-checkbox-input]';
const LABEL = '[data-test-wu-checkbox-label]';
const root = () => document.querySelector<HTMLLabelElement>(ROOT)!;
const input = () => document.querySelector<HTMLInputElement>(INPUT)!;
const label = () => document.querySelector<HTMLElement>(LABEL);

describe('Checkbox', () => {
  test('it renders a native checkbox inside the kit label', () => {
    render(<Checkbox />);

    expect(root().getAttribute('class')).toBe('wu-checkbox');
    expect(root().tagName).toBe('LABEL');
    expect(document.querySelector(`${ROOT} > ${INPUT}`)!.getAttribute('type')).toBe('checkbox');
    expect(input().className).toBe('wu-checkbox-input');
  });

  test('label renders the kit label text, and no label part without it', () => {
    const { unmount } = render(<Checkbox label="Include archived" />);
    expect(label()!.textContent).toBe('Include archived');
    expect(label()!.className).toBe('wu-checkbox-label');
    unmount();

    render(<Checkbox />);
    expect(label()).toBeNull();
  });

  test('checked sets the checked state both ways', () => {
    const { rerender } = render(<Checkbox checked onChange={() => {}} />);
    expect(input().checked).toBe(true);

    rerender(<Checkbox checked={false} onChange={() => {}} />);
    expect(input().checked).toBe(false);
  });

  test('a controlled checkbox stays as the caller keeps it', () => {
    render(<Checkbox checked={false} onChange={() => {}} />);

    fireEvent.click(input());

    expect(input().checked, 'the caller did not update checked').toBe(false);
  });

  test('value lands on the native value attribute', () => {
    render(<Checkbox value="archived" />);

    expect(input().getAttribute('value')).toBe('archived');
  });

  test('disabled disables the input both ways', () => {
    const { rerender } = render(<Checkbox disabled />);
    expect(input().disabled).toBe(true);

    rerender(<Checkbox disabled={false} />);
    expect(input().disabled).toBe(false);
  });

  test('indeterminate sets the DOM property on mount and on change', () => {
    const { rerender } = render(<Checkbox indeterminate />);
    expect(input().indeterminate, 'set on mount').toBe(true);
    expect(input().hasAttribute('indeterminate'), 'a property, not an attribute').toBe(false);

    rerender(<Checkbox indeterminate={false} />);
    expect(input().indeterminate, 'cleared on update').toBe(false);

    rerender(<Checkbox indeterminate />);
    expect(input().indeterminate, 'set again on update').toBe(true);
  });

  test('sizes fold into sm and lg; md and unknown sizes render the default', () => {
    for (const [size, modifier] of Object.entries({ xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' })) {
      const { unmount } = render(<Checkbox size={size} label="Pool" />);
      expect(root().getAttribute('class'), `${size} renders ${modifier}`).toBe(`wu-checkbox ${modifier}`);
      expect(input().className).toBe('wu-checkbox-input');
      unmount();
    }
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<Checkbox size={size} />);
      expect(root().getAttribute('class'), `${size} renders the default`).toBe('wu-checkbox');
      unmount();
    }
  });

  test('required sets aria-required both ways', () => {
    const { rerender } = render(<Checkbox required />);
    expect(input().getAttribute('aria-required')).toBe('true');

    rerender(<Checkbox required={false} />);
    expect(input().hasAttribute('aria-required')).toBe(false);
  });

  test('status error sets data-wu-status and aria-invalid', () => {
    render(<Checkbox status="error" />);

    expect(input().getAttribute('data-wu-status')).toBe('error');
    expect(input().getAttribute('aria-invalid')).toBe('true');
  });

  test('status warning and success set data-wu-status without aria-invalid', () => {
    for (const status of ['warning', 'success']) {
      const { unmount } = render(<Checkbox status={status} />);
      expect(input().getAttribute('data-wu-status')).toBe(status);
      expect(input().hasAttribute('aria-invalid')).toBe(false);
      unmount();
    }
  });

  test('an unknown or missing status sets nothing', () => {
    const { unmount } = render(<Checkbox status="nope" />);
    expect(input().hasAttribute('data-wu-status')).toBe(false);
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    unmount();

    render(<Checkbox />);
    expect(input().hasAttribute('data-wu-status')).toBe(false);
  });

  test('invalid aliases error and valid aliases success', () => {
    const { unmount } = render(<Checkbox invalid />);
    expect(input().getAttribute('data-wu-status')).toBe('error');
    expect(input().getAttribute('aria-invalid')).toBe('true');
    unmount();

    render(<Checkbox valid />);
    expect(input().getAttribute('data-wu-status')).toBe('success');
    expect(input().hasAttribute('aria-invalid')).toBe(false);
  });

  test('status wins over invalid and valid', () => {
    render(<Checkbox status="warning" invalid valid />);

    expect(input().getAttribute('data-wu-status')).toBe('warning');
    expect(input().hasAttribute('aria-invalid')).toBe(false);
  });

  test('aria-invalid flips off when the status leaves error', () => {
    const { rerender } = render(<Checkbox invalid />);
    expect(input().getAttribute('aria-invalid')).toBe('true');

    rerender(<Checkbox invalid={false} />);
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    expect(input().hasAttribute('data-wu-status')).toBe(false);
  });

  test('describedBy lands on the input', () => {
    render(<Checkbox describedBy="help-1" />);

    expect(input().getAttribute('aria-describedby')).toBe('help-1');
  });

  test('onChange receives the new checked value and the change event', () => {
    const onChange = vi.fn();
    render(<Checkbox checked={false} onChange={onChange} />);

    fireEvent.click(input());

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0], 'first argument is the new checked value').toBe(true);
    expect(onChange.mock.calls[0]![1].type).toBe('change');
  });

  test('onChange reports false when unchecking', () => {
    const onChange = vi.fn();
    render(<Checkbox checked onChange={onChange} />);

    fireEvent.click(input());

    expect(onChange.mock.calls[0]![0]).toBe(false);
  });

  test('a change without onChange does not throw', () => {
    render(<Checkbox />);

    fireEvent.click(input());

    expect(input().checked).toBe(true);
  });

  test('attributes land on the label element, not on the input', () => {
    render(<Checkbox className="extra" data-test-x="" />);

    expect(root().className).toBe('wu-checkbox extra');
    expect(root().hasAttribute('data-test-x')).toBe(true);
    expect(input().hasAttribute('data-test-x')).toBe(false);
    expect(input().classList.contains('extra')).toBe(false);
  });

  test('a ref reaches the wu-checkbox label, not the input', () => {
    const ref = createRef<HTMLLabelElement>();
    render(<Checkbox ref={ref} />);

    expect(ref.current).toBe(root());
  });

  test('aria-label and aria-labelledby go to the input, and an update follows', () => {
    const { rerender } = render(<Checkbox aria-label="Select row" aria-labelledby="row-1" />);

    expect(input().getAttribute('aria-label')).toBe('Select row');
    expect(input().getAttribute('aria-labelledby')).toBe('row-1');
    expect(root().hasAttribute('aria-label')).toBe(false);
    expect(root().hasAttribute('aria-labelledby')).toBe(false);

    rerender(<Checkbox aria-label="Select unit" aria-labelledby="row-1" />);
    expect(input().getAttribute('aria-label'), 'an update follows to the input').toBe('Select unit');
    expect(root().hasAttribute('aria-label')).toBe(false);
  });
});
