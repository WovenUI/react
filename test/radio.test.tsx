import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Radio } from '../src/components/radio';

const ROOT = '[data-test-wu-radio]';
const INPUT = '[data-test-wu-radio-input]';
const LABEL = '[data-test-wu-radio-label]';
const root = () => document.querySelector<HTMLLabelElement>(ROOT)!;
const input = () => document.querySelector<HTMLInputElement>(INPUT)!;
const label = () => document.querySelector<HTMLElement>(LABEL);

describe('Radio', () => {
  test('it renders a label wrapping a native radio', () => {
    render(<Radio name="plan" value="a" label="A" />);

    expect(root().tagName).toBe('LABEL');
    expect(root().getAttribute('class')).toBe('wu-radio');
    expect(document.querySelector(`${ROOT} > input${INPUT}`)!.getAttribute('type')).toBe('radio');
    expect(input().className).toBe('wu-radio-input');
  });

  test('name and value are written to the input', () => {
    render(<Radio name="plan" value="monthly" label="Monthly" />);

    expect(input().getAttribute('name')).toBe('plan');
    expect(input().value).toBe('monthly');
  });

  test('checked drives the checked state both ways', () => {
    const { rerender } = render(<Radio name="plan" value="a" checked label="A" onChange={() => {}} />);
    expect(input().checked).toBe(true);

    rerender(<Radio name="plan" value="a" checked={false} label="A" onChange={() => {}} />);
    expect(input().checked).toBe(false);
  });

  test('label renders the kit label', () => {
    render(<Radio name="plan" value="a" label="Rented" />);

    expect(label()!.tagName).toBe('SPAN');
    expect(label()!.className).toBe('wu-radio-label');
    expect(label()!.textContent).toBe('Rented');
  });

  test('children win over label', () => {
    render(
      <Radio name="plan" value="a" label="Ignored">
        <strong data-test-own="">Villa</strong>
      </Radio>,
    );

    expect(document.querySelector(`${LABEL} [data-test-own]`)!.textContent).toBe('Villa');
    expect(label()!.textContent).not.toContain('Ignored');
  });

  test('false children fall back to label', () => {
    render(
      <Radio name="plan" value="a" label="Fallback">
        {false}
      </Radio>,
    );

    expect(label()!.textContent).toBe('Fallback');
  });

  test('no label and no children render no label span', () => {
    const { unmount } = render(<Radio name="plan" value="a" aria-label="A" />);
    expect(label()).toBeNull();
    unmount();

    render(<Radio name="plan" value="a" label="" />);
    expect(label()).toBeNull();
  });

  test('disabled disables the input both ways', () => {
    const { rerender } = render(<Radio name="plan" value="a" label="A" disabled />);
    expect(input().disabled).toBe(true);

    rerender(<Radio name="plan" value="a" label="A" disabled={false} />);
    expect(input().disabled).toBe(false);
  });

  test('sizes fold into sm and lg, and md or unknown render the default', () => {
    for (const [size, modifier] of Object.entries({ xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' })) {
      const { unmount } = render(<Radio size={size} name="p" value="a" label="A" />);
      expect(root().getAttribute('class'), `${size} renders ${modifier}`).toBe(`wu-radio ${modifier}`);
      unmount();
    }
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<Radio size={size} name="p" value="a" label="A" />);
      expect(root().getAttribute('class'), `${size} renders the default`).toBe('wu-radio');
      unmount();
    }
  });

  test('status is written as data-wu-status on the input, without aria-invalid', () => {
    for (const status of ['error', 'warning', 'success']) {
      const { unmount } = render(<Radio status={status} name="p" value="a" label="A" />);
      expect(input().getAttribute('data-wu-status')).toBe(status);
      expect(input().hasAttribute('aria-invalid'), `${status} leaves aria-invalid to the group`).toBe(false);
      unmount();
    }
  });

  test('an unknown status and no status write nothing', () => {
    const { unmount } = render(<Radio status="danger" name="p" value="a" label="A" />);
    expect(input().hasAttribute('data-wu-status')).toBe(false);
    unmount();

    render(<Radio name="p" value="a" label="A" />);
    expect(input().hasAttribute('data-wu-status')).toBe(false);
  });

  test('invalid and valid alias error and success, and status wins', () => {
    const a = render(<Radio invalid name="p" value="a" label="A" />);
    expect(input().getAttribute('data-wu-status')).toBe('error');
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    a.unmount();

    const b = render(<Radio valid name="p" value="a" label="A" />);
    expect(input().getAttribute('data-wu-status')).toBe('success');
    b.unmount();

    render(<Radio status="warning" invalid name="p" value="a" label="A" />);
    expect(input().getAttribute('data-wu-status')).toBe('warning');
  });

  test('describedBy is written as aria-describedby', () => {
    const { unmount } = render(<Radio describedBy="hint-1" name="p" value="a" label="A" />);
    expect(input().getAttribute('aria-describedby')).toBe('hint-1');
    unmount();

    render(<Radio name="p" value="a" label="A" />);
    expect(input().hasAttribute('aria-describedby')).toBe(false);
  });

  test('onChange receives the value and the event when the radio becomes checked', () => {
    const onChange = vi.fn();
    render(<Radio name="p" value="rented" label="Rented" onChange={onChange} />);

    fireEvent.click(input());

    expect(onChange).toHaveBeenCalledTimes(1);
    const [value, event] = onChange.mock.calls[0]!;
    expect(value).toBe('rented');
    expect(event.type).toBe('change');
    expect(event.target).toBe(input());
  });

  test('clicking the label checks the radio and reports it', () => {
    const onChange = vi.fn();
    render(<Radio name="p" value="a" label="A" onChange={onChange} />);

    fireEvent.click(label()!);

    expect(input().checked).toBe(true);
    expect(onChange.mock.calls.map(([value]) => value)).toEqual(['a']);
  });

  test('clicking a checked radio does not report again', () => {
    const onChange = vi.fn();
    render(<Radio name="p" value="a" label="A" checked onChange={onChange} />);

    fireEvent.click(input());

    expect(onChange).not.toHaveBeenCalled();
  });

  test('a set reports the radio that was picked', () => {
    const onChange = vi.fn();
    render(
      <>
        <Radio name="type" value="villa" label="Villa" onChange={onChange} data-test-villa="" />
        <Radio name="type" value="flat" label="Flat" onChange={onChange} data-test-flat="" />
      </>,
    );

    fireEvent.click(document.querySelector(`[data-test-flat] ${INPUT}`)!);
    fireEvent.click(document.querySelector(`[data-test-villa] ${INPUT}`)!);

    expect(onChange.mock.calls.map(([value]) => value)).toEqual(['flat', 'villa']);
  });

  test('a disabled radio does not report', () => {
    const onChange = vi.fn();
    render(<Radio name="p" value="a" label="A" disabled onChange={onChange} />);

    fireEvent.click(label()!);

    expect(input().checked).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('a change without onChange does not throw', () => {
    render(<Radio name="p" value="a" label="A" />);

    fireEvent.click(input());

    expect(input().checked).toBe(true);
  });

  test('rest props land on the label', () => {
    render(<Radio name="p" value="a" label="A" className="custom" data-test-x="1" />);

    expect(root().className).toBe('wu-radio custom');
    expect(root().getAttribute('data-test-x')).toBe('1');
    expect(input().hasAttribute('data-test-x')).toBe(false);
  });

  test('a ref reaches the label', () => {
    const ref = createRef<HTMLLabelElement>();
    render(<Radio name="p" value="a" label="A" ref={ref} />);

    expect(ref.current).toBe(root());
  });
});
