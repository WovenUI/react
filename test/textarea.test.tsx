import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test } from 'vitest';
import { Textarea } from '../src/components/textarea';

const area = () => document.querySelector<HTMLTextAreaElement>('[data-test-wu-textarea]')!;

describe('Textarea', () => {
  test('renders a textarea with the kit class and three rows by default', () => {
    render(<Textarea />);

    expect(area().tagName).toBe('TEXTAREA');
    expect(area().getAttribute('class')).toBe('wu-textarea');
    expect(area().getAttribute('rows')).toBe('3');
    expect(area().hasAttribute('style')).toBe(false);
    expect(area().hasAttribute('aria-invalid')).toBe(false);
    expect(area().hasAttribute('data-wu-status')).toBe(false);
  });

  test('rows sets the row count', () => {
    render(<Textarea rows={6} />);

    expect(area().getAttribute('rows')).toBe('6');
  });

  test('value fills the textarea and follows updates', () => {
    const { rerender } = render(<Textarea value="First" onInput={() => {}} />);
    expect(area().value).toBe('First');

    rerender(<Textarea value="Second" onInput={() => {}} />);
    expect(area().value).toBe('Second');
  });

  test('placeholder and maxlength reach the textarea', () => {
    render(<Textarea placeholder="Notes" maxlength={140} />);

    expect(area().getAttribute('placeholder')).toBe('Notes');
    expect(area().getAttribute('maxlength')).toBe('140');
  });

  test('disabled disables the textarea, both ways', () => {
    const { rerender } = render(<Textarea disabled />);
    expect(area().disabled).toBe(true);

    rerender(<Textarea disabled={false} />);
    expect(area().disabled).toBe(false);
  });

  test('readonly sets readonly, both ways', () => {
    const { rerender } = render(<Textarea readonly />);
    expect(area().hasAttribute('readonly')).toBe(true);

    rerender(<Textarea readonly={false} />);
    expect(area().hasAttribute('readonly')).toBe(false);
  });

  test('resize writes a resize style for known values', () => {
    for (const resize of ['none', 'both', 'horizontal', 'vertical']) {
      const { unmount } = render(<Textarea resize={resize} />);
      expect(area().getAttribute('style'), `${resize} is written`).toBe(`resize: ${resize};`);
      unmount();
    }
  });

  test('an unknown resize writes no style', () => {
    render(<Textarea resize="diagonal" />);

    expect(area().hasAttribute('style')).toBe(false);
  });

  test('status error sets data-wu-status and aria-invalid', () => {
    render(<Textarea status="error" />);

    expect(area().getAttribute('data-wu-status')).toBe('error');
    expect(area().getAttribute('aria-invalid')).toBe('true');
  });

  test('status warning and success set data-wu-status without aria-invalid', () => {
    for (const status of ['warning', 'success']) {
      const { unmount } = render(<Textarea status={status} />);
      expect(area().getAttribute('data-wu-status')).toBe(status);
      expect(area().hasAttribute('aria-invalid'), `${status} is not invalid`).toBe(false);
      unmount();
    }
  });

  test('an unknown status sets nothing', () => {
    render(<Textarea status="nonsense" />);

    expect(area().hasAttribute('data-wu-status')).toBe(false);
    expect(area().hasAttribute('aria-invalid')).toBe(false);
  });

  test('invalid aliases error and valid aliases success', () => {
    const { unmount } = render(<Textarea invalid />);
    expect(area().getAttribute('data-wu-status')).toBe('error');
    expect(area().getAttribute('aria-invalid')).toBe('true');
    unmount();

    render(<Textarea valid />);
    expect(area().getAttribute('data-wu-status')).toBe('success');
    expect(area().hasAttribute('aria-invalid')).toBe(false);
  });

  test('status wins over invalid, and invalid wins over valid', () => {
    const { unmount } = render(<Textarea status="warning" invalid />);
    expect(area().getAttribute('data-wu-status')).toBe('warning');
    unmount();

    render(<Textarea invalid valid />);
    expect(area().getAttribute('data-wu-status')).toBe('error');
  });

  test('onInput receives the value and the event', () => {
    const calls: Array<[string, string]> = [];
    render(<Textarea onInput={(value, event) => calls.push([value, event.type])} />);

    fireEvent.input(area(), { target: { value: 'Hello' } });

    expect(calls).toEqual([['Hello', 'input']]);
  });

  test('onChange receives the value and the event', () => {
    const calls: Array<[string, string]> = [];
    render(<Textarea onChange={(value, event) => calls.push([value, event.type])} />);

    area().value = 'Done';
    fireEvent.change(area());

    expect(calls).toEqual([['Done', 'change']]);
  });

  test('typing without callbacks does not throw', () => {
    render(<Textarea />);

    fireEvent.input(area(), { target: { value: 'Free' } });
    fireEvent.change(area());

    expect(area().value).toBe('Free');
  });

  test('size is accepted and ignored', () => {
    render(<Textarea size="lg" />);

    expect(area().getAttribute('class')).toBe('wu-textarea');
    expect(area().hasAttribute('size')).toBe(false);
  });

  test('rest props land on the textarea and a ref reaches it', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea className="extra" data-test-x="" style={{ color: 'red' }} ref={ref} />);

    expect(area().className).toBe('wu-textarea extra');
    expect(area().hasAttribute('data-test-x')).toBe(true);
    expect(area().style.color, 'a passed style wins').toBe('red');
    expect(ref.current).toBe(area());
  });
});
