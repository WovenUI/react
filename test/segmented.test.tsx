import { fireEvent, render } from '@testing-library/react';
import { createRef, useState } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Segmented, type SegmentedOption } from '../src/components/segmented';

const ROOT = '[data-test-wu-segmented]';
const item = (id: string) => `[data-test-wu-segmented-item="${id}"]`;
const input = (id: string) => `${item(id)} .wu-segmented-input`;
const q = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const root = () => q(ROOT);
const inputs = () => [...document.querySelectorAll<HTMLInputElement>(`${ROOT} .wu-segmented-input`)];
const checkedIds = () => inputs().filter((el) => el.checked).map((el) => el.value);
const key = (target: Element, name: string) => fireEvent.keyDown(target, { key: name });

const options: SegmentedOption[] = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
];

describe('Segmented', () => {
  test('single mode renders radios sharing one name in a radiogroup', () => {
    render(<Segmented options={options} />);

    expect(root().getAttribute('role')).toBe('radiogroup');
    expect(inputs()).toHaveLength(3);
    expect(inputs().every((el) => el.type === 'radio'), 'every segment is a radio').toBe(true);
    expect(new Set(inputs().map((el) => el.name)).size, 'they share one name').toBe(1);
    expect(q(item('day')).className).toBe('wu-segmented-item gap-2');
    expect(q(`${item('day')} .wu-segmented-label`).textContent).toBe('Day');
  });

  test('two instances get different names', () => {
    render(
      <>
        <Segmented options={options} data-test-a="" />
        <Segmented options={options} data-test-b="" />
      </>,
    );

    const a = q<HTMLInputElement>('[data-test-a] .wu-segmented-input').name;
    const b = q<HTMLInputElement>('[data-test-b] .wu-segmented-input').name;
    expect(a).not.toBe(b);
  });

  test('options keyed by value work like options keyed by id', () => {
    const onChange = vi.fn();
    render(
      <Segmented
        options={[
          { value: 'x', label: 'X' },
          { value: 'y', label: 'Y' },
        ]}
        onChange={onChange}
      />,
    );

    expect(q<HTMLInputElement>(input('x')).value).toBe('x');
    fireEvent.click(q(input('y')));
    expect(onChange.mock.calls[0]![0]).toBe('y');
  });

  test('uncontrolled mode starts on the first enabled option', () => {
    render(
      <Segmented
        options={[
          { id: 'a', label: 'A', disabled: true },
          { id: 'b', label: 'B' },
        ]}
      />,
    );

    expect(checkedIds()).toEqual(['b']);
  });

  test('uncontrolled mode keeps its own value after a click', () => {
    const onChange = vi.fn();
    render(<Segmented options={options} onChange={onChange} />);

    fireEvent.click(q(input('month')));

    expect(checkedIds()).toEqual(['month']);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('value selects the matching segment and follows changes', () => {
    const { rerender } = render(<Segmented options={options} value="week" />);
    expect(checkedIds()).toEqual(['week']);

    rerender(<Segmented options={options} value="month" />);
    expect(checkedIds()).toEqual(['month']);
  });

  test('a controlled value stays until the caller changes it', () => {
    render(<Segmented options={options} value="day" />);

    fireEvent.click(q(input('week')));

    expect(checkedIds()).toEqual(['day']);
  });

  test('onChange receives the id and the option in single mode', () => {
    const onChange = vi.fn();
    render(<Segmented options={options} value="day" onChange={onChange} />);

    fireEvent.click(q(input('week')));

    expect(onChange).toHaveBeenCalledTimes(1);
    const [value, option] = onChange.mock.calls[0]!;
    expect(value).toBe('week');
    expect(option.id).toBe('week');
    expect(option.label).toBe('Week');
  });

  test('a disabled option renders a disabled input and cannot be chosen', () => {
    const onChange = vi.fn();
    render(
      <Segmented
        options={[
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B', disabled: true },
        ]}
        onChange={onChange}
      />,
    );

    expect(q<HTMLInputElement>(input('b')).disabled).toBe(true);
    expect(q<HTMLInputElement>(input('a')).disabled).toBe(false);
    fireEvent.click(q(item('b')));
    expect(onChange).not.toHaveBeenCalled();
    expect(checkedIds()).toEqual(['a']);
  });

  test('multiple renders checkboxes in a group', () => {
    render(<Segmented options={options} multiple />);

    expect(root().getAttribute('role')).toBe('group');
    expect(inputs().every((el) => el.type === 'checkbox'), 'every segment is a checkbox').toBe(true);
  });

  test('multiple mode checks every id in the array value', () => {
    render(<Segmented options={options} multiple value={['day', 'month']} />);

    expect(checkedIds()).toEqual(['day', 'month']);
  });

  test('multiple mode without an array value starts with nothing checked', () => {
    const { unmount } = render(<Segmented options={options} multiple value="day" />);
    expect(checkedIds()).toEqual([]);
    unmount();

    render(<Segmented options={options} multiple />);
    expect(checkedIds()).toEqual([]);
  });

  test('multiple mode reports the next array, adding and removing', () => {
    const calls: Array<[string | string[], string]> = [];
    function Host() {
      const [value, setValue] = useState<string | string[]>(['day']);
      return (
        <Segmented
          options={options}
          multiple
          value={value}
          onChange={(next, option) => {
            calls.push([next, option.id]);
            setValue(next);
          }}
        />
      );
    }
    render(<Host />);

    fireEvent.click(q(input('week')));
    expect(calls[0]).toEqual([['day', 'week'], 'week']);
    expect(checkedIds()).toEqual(['day', 'week']);

    fireEvent.click(q(input('day')));
    expect(calls[1]).toEqual([['week'], 'day']);
    expect(checkedIds()).toEqual(['week']);
  });

  test('uncontrolled multiple mode keeps its own array', () => {
    render(<Segmented options={options} multiple />);

    fireEvent.click(q(input('week')));
    fireEvent.click(q(input('month')));

    expect(checkedIds()).toEqual(['week', 'month']);
  });

  test('ArrowRight and ArrowLeft move the value and focus, wrapping', () => {
    const onChange = vi.fn();
    render(<Segmented options={options} onChange={onChange} />);

    key(root(), 'ArrowRight');
    expect(checkedIds()).toEqual(['week']);
    expect(document.activeElement).toBe(q(input('week')));

    key(root(), 'ArrowLeft');
    key(root(), 'ArrowLeft');
    expect(checkedIds(), 'ArrowLeft wraps to the end').toEqual(['month']);
    expect(document.activeElement).toBe(q(input('month')));

    key(root(), 'ArrowRight');
    expect(checkedIds(), 'ArrowRight wraps to the start').toEqual(['day']);
    expect(onChange.mock.calls.map(([value]) => value)).toEqual(['week', 'day', 'month', 'day']);
  });

  test('Home and End jump to the first and last enabled segment', () => {
    render(
      <Segmented
        options={[
          { id: 'a', label: 'A', disabled: true },
          { id: 'b', label: 'B' },
          { id: 'c', label: 'C' },
          { id: 'd', label: 'D', disabled: true },
        ]}
      />,
    );

    key(root(), 'End');
    expect(checkedIds()).toEqual(['c']);
    key(root(), 'Home');
    expect(checkedIds()).toEqual(['b']);
  });

  test('arrows skip disabled segments', () => {
    const onChange = vi.fn();
    render(
      <Segmented
        options={[
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B', disabled: true },
          { id: 'c', label: 'C' },
        ]}
        onChange={onChange}
      />,
    );

    key(root(), 'ArrowRight');

    expect(checkedIds()).toEqual(['c']);
    expect(onChange.mock.calls.map(([value]) => value)).toEqual(['c']);
  });

  test('arrows follow the reading direction in RTL', () => {
    document.documentElement.setAttribute('dir', 'rtl');
    render(<Segmented options={options} />);

    key(root(), 'ArrowLeft');
    expect(checkedIds(), 'ArrowLeft moves forward').toEqual(['week']);

    key(root(), 'ArrowRight');
    expect(checkedIds(), 'ArrowRight moves back').toEqual(['day']);
  });

  test('other keys do nothing, and a caller onKeyDown still runs', () => {
    const onChange = vi.fn();
    const onKeyDown = vi.fn();
    render(<Segmented options={options} onChange={onChange} onKeyDown={onKeyDown} />);

    key(root(), 'ArrowDown');
    key(root(), 'A');

    expect(checkedIds()).toEqual(['day']);
    expect(onChange).not.toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalledTimes(2);
  });

  test('multiple mode arrows move focus only', () => {
    const onChange = vi.fn();
    render(<Segmented options={options} multiple onChange={onChange} />);

    q(input('day')).focus();
    key(q(input('day')), 'ArrowRight');

    expect(document.activeElement).toBe(q(input('week')));
    expect(onChange, 'no value change').not.toHaveBeenCalled();
    expect(checkedIds()).toEqual([]);

    key(q(input('week')), 'End');
    expect(document.activeElement).toBe(q(input('month')));
  });

  test('iconOnly hides labels visually and adds a title', () => {
    const { unmount } = render(<Segmented options={options} iconOnly />);
    expect(q(`${item('day')} .wu-segmented-label`).className).toBe('wu-segmented-label sr-only');
    expect(q(item('day')).getAttribute('title')).toBe('Day');
    unmount();

    render(<Segmented options={options} />);
    expect(q(`${item('day')} .wu-segmented-label`).className).toBe('wu-segmented-label');
    expect(q(item('day')).hasAttribute('title')).toBe(false);
  });

  test('fill adds w-full, otherwise self-start', () => {
    const { unmount } = render(<Segmented options={options} fill />);
    expect(root().getAttribute('class')).toBe('wu-segmented w-full');
    unmount();

    render(<Segmented options={options} />);
    expect(root().getAttribute('class')).toBe('wu-segmented self-start');
  });

  test('fit adds the kit fit modifier', () => {
    render(<Segmented options={options} fit />);

    expect(root().getAttribute('class')).toBe('wu-segmented fit self-start');
  });

  test('fit false or no fit leaves the kit fit modifier off', () => {
    const { unmount } = render(<Segmented options={options} fit={false} />);
    expect(root().classList.contains('fit')).toBe(false);
    unmount();

    render(<Segmented options={options} />);
    expect(root().classList.contains('fit')).toBe(false);
  });

  test('sizes fold into sm and lg, and md or unknown render the default', () => {
    for (const [size, modifier] of Object.entries({ xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' })) {
      const { unmount } = render(<Segmented options={options} size={size} />);
      expect(root().getAttribute('class'), `${size} renders ${modifier}`).toBe(`wu-segmented ${modifier} self-start`);
      unmount();
    }
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<Segmented options={options} size={size} />);
      expect(root().getAttribute('class'), `${size} renders the default`).toBe('wu-segmented self-start');
      unmount();
    }
  });

  test('an option icon renders a Phosphor icon in the icon span', () => {
    render(
      <Segmented
        options={[
          { id: 'list', label: 'List', icon: 'list' },
          { id: 'grid', label: 'Grid' },
        ]}
      />,
    );

    expect(document.querySelector(`${item('list')} .wu-segmented-icon[aria-hidden="true"] i.ph.ph-list`)).not.toBeNull();
    expect(document.querySelector(`${item('grid')} .wu-segmented-icon`)).toBeNull();
  });

  test('a node passed as icon replaces the Phosphor icon', () => {
    render(<Segmented options={[{ id: 'list', label: 'List', icon: 'list' }]} icon={<b data-test-own-icon="">*</b>} />);

    expect(document.querySelector(`${item('list')} .wu-segmented-icon[aria-hidden="true"] [data-test-own-icon]`)).not.toBeNull();
    expect(document.querySelector(`${item('list')} i.ph`)).toBeNull();
  });

  test('a function passed as icon receives the option', () => {
    render(<Segmented options={[{ id: 'list', label: 'List', icon: 'list' }]} icon={(option) => <b data-test-own-icon="">{option.id}</b>} />);

    expect(q(`${item('list')} .wu-segmented-icon [data-test-own-icon]`).textContent).toBe('list');
    expect(document.querySelector(`${item('list')} i.ph`)).toBeNull();
  });

  test('an option count renders a badge grouped for locale', () => {
    const counted: SegmentedOption[] = [
      { id: 'open', label: 'Open', count: 1234 },
      { id: 'done', label: 'Done', count: 0 },
      { id: 'all', label: 'All' },
    ];
    const { unmount } = render(<Segmented options={counted} locale="en-US" />);

    expect(q('[data-test-wu-segmented-count="open"]').className).toBe('wu-badge');
    expect(q('[data-test-wu-segmented-count="open"]').textContent).toBe('1,234');
    expect(q('[data-test-wu-segmented-count="done"]').textContent, 'a zero count still renders').toBe('0');
    expect(document.querySelector('[data-test-wu-segmented-count="all"]')).toBeNull();
    unmount();

    render(<Segmented options={counted} locale="de-DE" />);
    expect(q('[data-test-wu-segmented-count="open"]').textContent).toBe('1.234');
  });

  test('without locale a count uses the browser language', () => {
    render(<Segmented options={[{ id: 'open', label: 'Open', count: 7 }]} />);

    expect(q('[data-test-wu-segmented-count="open"]').textContent).toBe(new Intl.NumberFormat(navigator.language).format(7));
  });

  test('no options render an empty group that ignores keys', () => {
    const onChange = vi.fn();
    render(<Segmented onChange={onChange} />);

    expect(root()).not.toBeNull();
    expect(document.querySelector('.wu-segmented-item')).toBeNull();
    key(root(), 'ArrowRight');
    expect(onChange).not.toHaveBeenCalled();
  });

  test('rest props and a ref land on the root', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Segmented options={options} className="custom" data-test-x="1" aria-label="View" ref={ref} />);

    expect(root().className).toBe('wu-segmented self-start custom');
    expect(root().getAttribute('data-test-x')).toBe('1');
    expect(root().getAttribute('aria-label')).toBe('View');
    expect(ref.current).toBe(root());
  });
});
