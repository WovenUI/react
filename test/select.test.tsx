import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Select } from '../src/components/select';

const SELECT = '[data-test-wu-select]';
const OPTION = '[data-test-wu-select-option]';
const select = () => document.querySelector<HTMLSelectElement>(SELECT)!;
const rows = () => [...document.querySelectorAll<HTMLOptionElement>(OPTION)];
const objects = [
  { value: 1, label: 'Dubai' },
  { value: 2, label: 'Abu Dhabi' },
];

describe('Select', () => {
  test('it renders a native select with the kit class', () => {
    render(<Select options={['A', 'B']} />);

    expect(select().tagName).toBe('SELECT');
    expect(select().getAttribute('class')).toBe('wu-select');
  });

  test('string options use the string as value and label', () => {
    render(<Select options={['Villa', 'Flat']} />);

    expect(rows().map((el) => el.textContent)).toEqual(['Villa', 'Flat']);
    expect(rows().map((el) => el.value)).toEqual(['Villa', 'Flat']);
  });

  test('object options use value and label', () => {
    render(<Select options={objects} />);

    expect(rows().map((el) => el.textContent)).toEqual(['Dubai', 'Abu Dhabi']);
    expect(rows().map((el) => el.value)).toEqual(['1', '2']);
  });

  test('no options render an empty select', () => {
    render(<Select />);

    expect(select()).not.toBeNull();
    expect(rows()).toHaveLength(0);
  });

  test('value selects the option it strictly equals and follows a new value', () => {
    const { rerender } = render(<Select options={objects} value={2} />);
    expect(select().value).toBe('2');

    rerender(<Select options={objects} value={1} />);
    expect(select().value).toBe('1');
  });

  test('a string value does not match a numeric option', () => {
    render(<Select options={objects} value="2" placeholder="Pick" />);

    expect(select().value, 'the placeholder stays selected').toBe('');
  });

  test('placeholder renders a disabled first option, selected while nothing matches', () => {
    render(<Select options={['A', 'B']} placeholder="Choose a type" />);

    const first = select().options[0]!;
    expect(first.textContent).toBe('Choose a type');
    expect(first.value).toBe('');
    expect(first.disabled, 'the placeholder is disabled').toBe(true);
    expect(first.selected, 'and selected').toBe(true);
    expect(first.hasAttribute('data-test-wu-select-option'), 'it is not an option row').toBe(false);
  });

  test('the placeholder is not selected once a value matches', () => {
    render(<Select options={['A', 'B']} value="B" placeholder="Choose" />);

    expect(select().options[0]!.selected).toBe(false);
    expect(select().value).toBe('B');
  });

  test('no placeholder renders no extra option', () => {
    render(<Select options={['A', 'B']} />);

    expect(select().options).toHaveLength(2);
  });

  test('onChange receives the value as a string and the event', () => {
    const onChange = vi.fn();
    render(<Select options={objects} onChange={onChange} />);

    fireEvent.change(select(), { target: { value: '2' } });

    expect(onChange).toHaveBeenCalledTimes(1);
    const [value, event] = onChange.mock.calls[0]!;
    expect(value, 'the numeric option arrives as a string').toBe('2');
    expect(event.type).toBe('change');
    expect(event.target).toBe(select());
  });

  test('a change without onChange does not throw and keeps the pick', () => {
    render(<Select options={['A', 'B']} placeholder="Choose" />);

    fireEvent.change(select(), { target: { value: 'B' } });

    expect(select().value).toBe('B');
  });

  test('disabled disables the select both ways', () => {
    const { rerender } = render(<Select options={['A']} disabled />);
    expect(select().disabled).toBe(true);

    rerender(<Select options={['A']} disabled={false} />);
    expect(select().disabled).toBe(false);
  });

  test('sizes fold into sm and lg, and md or unknown render the default', () => {
    for (const [size, modifier] of Object.entries({ xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' })) {
      const { unmount } = render(<Select size={size} options={['A']} />);
      expect(select().getAttribute('class'), `${size} renders ${modifier}`).toBe(`wu-select ${modifier}`);
      expect(select().hasAttribute('size'), 'size is not the native size attribute').toBe(false);
      unmount();
    }
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<Select size={size} options={['A']} />);
      expect(select().getAttribute('class'), `${size} renders the default`).toBe('wu-select');
      unmount();
    }
  });

  test('error status sets data-wu-status and aria-invalid', () => {
    const { rerender } = render(<Select status="error" options={['A']} />);
    expect(select().getAttribute('data-wu-status')).toBe('error');
    expect(select().getAttribute('aria-invalid')).toBe('true');

    rerender(<Select status={undefined} options={['A']} />);
    expect(select().hasAttribute('data-wu-status')).toBe(false);
    expect(select().hasAttribute('aria-invalid')).toBe(false);
  });

  test('warning and success set data-wu-status without aria-invalid', () => {
    for (const status of ['warning', 'success']) {
      const { unmount } = render(<Select status={status} options={['A']} />);
      expect(select().getAttribute('data-wu-status')).toBe(status);
      expect(select().hasAttribute('aria-invalid')).toBe(false);
      unmount();
    }
  });

  test('an unknown status writes nothing', () => {
    render(<Select status="danger" options={['A']} />);

    expect(select().hasAttribute('data-wu-status')).toBe(false);
    expect(select().hasAttribute('aria-invalid')).toBe(false);
  });

  test('invalid and valid alias error and success, and status wins', () => {
    const { unmount } = render(<Select invalid options={['A']} />);
    expect(select().getAttribute('data-wu-status')).toBe('error');
    expect(select().getAttribute('aria-invalid')).toBe('true');
    unmount();

    const second = render(<Select valid options={['A']} />);
    expect(select().getAttribute('data-wu-status')).toBe('success');
    second.unmount();

    render(<Select status="success" invalid options={['A']} />);
    expect(select().getAttribute('data-wu-status')).toBe('success');
    expect(select().hasAttribute('aria-invalid')).toBe(false);
  });

  test('rest props land on the select', () => {
    render(<Select options={['A']} className="custom" data-test-x="1" aria-label="Type" />);

    expect(select().className).toBe('wu-select custom');
    expect(select().getAttribute('data-test-x')).toBe('1');
    expect(select().getAttribute('aria-label')).toBe('Type');
  });

  test('a ref reaches the select', () => {
    const ref = createRef<HTMLSelectElement>();
    render(<Select options={['A']} aria-label="Type" ref={ref} />);

    expect(ref.current).toBe(select());
  });
});
