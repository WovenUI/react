import { fireEvent, render } from '@testing-library/react';
import { createRef, useState } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { Input } from '../src/components/input';

const q = (selector: string) => document.querySelector<HTMLElement>(selector);
const input = () => document.querySelector<HTMLInputElement>('input')!;
const CLEAR = '[data-test-wu-input-clear]';
const AFFIX = '[data-test-wu-input-affix]';

describe('Input', () => {
  test('inputmode reaches the input', () => {
    render(<Input inputmode="numeric" />);

    expect(input().getAttribute('inputmode')).toBe('numeric');
    expect(input().getAttribute('type')).toBe('text');
  });

  test('no inputmode attribute without inputmode', () => {
    render(<Input />);

    expect(input().hasAttribute('inputmode')).toBe(false);
  });

  test('status sets data-wu-status, and aria-invalid only for errors', () => {
    render(
      <>
        <Input status="error" data-test-error="" />
        <Input status="warning" data-test-warning="" />
        <Input status="success" data-test-success="" />
        <Input invalid data-test-invalid="" />
        <Input status="nonsense" data-test-unknown="" />
      </>,
    );

    expect(q('[data-test-error]')!.getAttribute('data-wu-status')).toBe('error');
    expect(q('[data-test-error]')!.getAttribute('aria-invalid')).toBe('true');
    expect(q('[data-test-warning]')!.getAttribute('data-wu-status')).toBe('warning');
    expect(q('[data-test-warning]')!.hasAttribute('aria-invalid')).toBe(false);
    expect(q('[data-test-success]')!.getAttribute('data-wu-status')).toBe('success');
    expect(q('[data-test-invalid]')!.getAttribute('aria-invalid')).toBe('true');
    expect(q('[data-test-unknown]')!.className).toBe('wu-input');
    expect(q('[data-test-unknown]')!.hasAttribute('aria-invalid')).toBe(false);
    expect(q('[data-test-unknown]')!.hasAttribute('data-wu-status')).toBe(false);
  });

  test('onInput receives each value', () => {
    const seen: string[] = [];
    render(<Input onInput={(value) => seen.push(value)} />);

    fireEvent.input(input(), { target: { value: '123' } });

    expect(seen).toEqual(['123']);
  });

  test('a plain input renders bare, affixes wrap it in wu-input-affix', () => {
    const { unmount } = render(<Input size="xs" data-test-plain="" />);
    expect(q('[data-test-plain]')!.className, 'xs folds into sm').toBe('wu-input sm');
    expect(q(AFFIX)).toBeNull();
    unmount();

    render(<Input size="lg" prefixIcon="⌕" clearable value="Bay" onInput={() => {}} data-test-affixed="" />);
    expect(q(AFFIX)!.className, 'the size moves to the wrapper').toBe('wu-input-affix lg');
    expect(q('[data-test-affixed]')!.className).toBe('wu-input');
    expect(q('.wu-input-prefix')!.textContent).toBe('⌕');
    expect(q(CLEAR)!.className).toBe('wu-input-clear');
  });

  test('sizes fold into sm and lg; md and unknown sizes render the default', () => {
    for (const [size, modifier] of Object.entries({ xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' })) {
      const { unmount } = render(<Input size={size} />);
      expect(input().className, `${size} renders ${modifier}`).toBe(`wu-input ${modifier}`);
      unmount();
    }
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<Input size={size} />);
      expect(input().className, `${size} renders the default`).toBe('wu-input');
      unmount();
    }
  });

  // input-control: the one input element, bare or inside the affix wrapper.
  test('input-control: a bare input carries the defaults', () => {
    render(<Input />);

    expect(document.querySelectorAll('input')).toHaveLength(1);
    expect(input().hasAttribute('data-test-wu-input')).toBe(true);
    expect(input().getAttribute('type')).toBe('text');
    expect(input().getAttribute('class')).toBe('wu-input');
    expect(input().getAttribute('autocomplete')).toBe('off');
    expect(input().hasAttribute('dir')).toBe(false);
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    expect(input().hasAttribute('data-wu-status')).toBe(false);
    expect(input().hasAttribute('placeholder')).toBe(false);
    expect(input().hasAttribute('maxlength')).toBe(false);
    expect(input().disabled).toBe(false);
    expect(input().hasAttribute('readonly')).toBe(false);
  });

  test('input-control: tel, number, email and url are pinned to ltr', () => {
    for (const type of ['tel', 'number', 'email', 'url']) {
      const { unmount } = render(<Input type={type} />);
      expect(input().getAttribute('type')).toBe(type);
      expect(input().getAttribute('dir'), `${type} reads ltr`).toBe('ltr');
      unmount();
    }
  });

  test('input-control: other types carry no dir', () => {
    for (const type of ['text', 'search', 'password']) {
      const { unmount } = render(<Input type={type} />);
      expect(input().hasAttribute('dir'), `${type} has no dir`).toBe(false);
      unmount();
    }
  });

  test('input-control: native props reach the bare input', () => {
    render(<Input value="Bay" placeholder="Name" maxlength={20} autocomplete="name" disabled readonly />);

    expect(input().value).toBe('Bay');
    expect(input().getAttribute('placeholder')).toBe('Name');
    expect(input().getAttribute('maxlength')).toBe('20');
    expect(input().getAttribute('autocomplete')).toBe('name');
    expect(input().disabled).toBe(true);
    expect(input().hasAttribute('readonly')).toBe(true);
  });

  test('input-control: inside the affix wrapper the input keeps every prop and state', () => {
    render(
      <Input
        type="email"
        value="a@b.c"
        onInput={() => {}}
        placeholder="Email"
        maxlength={40}
        inputmode="email"
        status="error"
        size="sm"
        prefixIcon="@"
        data-test-x=""
        className="extra"
      />,
    );

    expect(document.querySelectorAll(`${AFFIX} > input`)).toHaveLength(1);
    expect(input().getAttribute('class'), 'no size on the inner input').toBe('wu-input extra');
    expect(input().value).toBe('a@b.c');
    expect(input().getAttribute('placeholder')).toBe('Email');
    expect(input().getAttribute('maxlength')).toBe('40');
    expect(input().getAttribute('inputmode')).toBe('email');
    expect(input().getAttribute('dir')).toBe('ltr');
    expect(input().getAttribute('autocomplete')).toBe('off');
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().getAttribute('data-wu-status')).toBe('error');
    expect(input().hasAttribute('data-test-x')).toBe(true);
    expect(q(AFFIX)!.hasAttribute('data-test-x')).toBe(false);
    expect(q(AFFIX)!.classList.contains('extra')).toBe(false);
  });

  test('input-control: onInput and onChange get the value and event in both layouts', () => {
    const calls: Array<[string, string, string | undefined]> = [];
    const onInput = vi.fn((value: string, event?: { type: string }) => calls.push(['input', value, event?.type]));
    const onChange = vi.fn((value: string, event: Event) => calls.push(['change', value, event.type]));

    const { unmount } = render(<Input onInput={onInput} onChange={onChange} />);
    fireEvent.input(input(), { target: { value: 'one' } });
    fireEvent.change(input());
    unmount();

    render(<Input suffixIcon="%" onInput={onInput} onChange={onChange} />);
    fireEvent.input(input(), { target: { value: 'two' } });
    fireEvent.change(input());

    expect(calls).toEqual([
      ['input', 'one', 'input'],
      ['change', 'one', 'change'],
      ['input', 'two', 'input'],
      ['change', 'two', 'change'],
    ]);
  });

  test('input-control: typing and committing without callbacks does not throw', () => {
    render(<Input />);

    fireEvent.input(input(), { target: { value: 'Free' } });
    fireEvent.change(input());

    expect(input().value).toBe('Free');
  });

  test('input-control: the prefix and suffix render hidden around the input', () => {
    render(<Input prefixIcon="⌕" suffixIcon="%" />);

    const parts = Array.from(q(AFFIX)!.children).map((child) => child.className);
    expect(parts).toEqual(['wu-input-prefix', 'wu-input', 'wu-input-suffix']);
    expect(q('.wu-input-prefix')!.getAttribute('aria-hidden')).toBe('true');
    expect(q('.wu-input-suffix')!.getAttribute('aria-hidden')).toBe('true');
    expect(q('.wu-input-suffix')!.textContent).toBe('%');
  });

  test('input-control: the clear button shows only with a value', () => {
    const { rerender } = render(<Input clearable value="" onInput={() => {}} />);
    expect(q(AFFIX), 'clearable alone wraps the input').not.toBeNull();
    expect(q(CLEAR)).toBeNull();

    rerender(<Input clearable value="Bay" onInput={() => {}} />);
    expect(q(CLEAR)!.getAttribute('type')).toBe('button');
    expect(q(CLEAR)!.getAttribute('aria-label')).toBe('Clear input');

    rerender(<Input clearable value={0} onInput={() => {}} />);
    expect(q(CLEAR), 'zero is a value').not.toBeNull();
  });

  test('input-control: a disabled or read only input hides the clear button', () => {
    const { unmount } = render(<Input clearable value="Bay" disabled />);
    expect(q(CLEAR)).toBeNull();
    unmount();

    render(<Input clearable value="Bay" readonly />);
    expect(q(CLEAR)).toBeNull();
  });

  test('input-control: the clear button replaces the suffix while it shows', () => {
    const { rerender } = render(<Input clearable suffixIcon="%" value="Bay" onInput={() => {}} />);
    expect(q(CLEAR)).not.toBeNull();
    expect(q('.wu-input-suffix')).toBeNull();

    rerender(<Input clearable suffixIcon="%" value="" onInput={() => {}} />);
    expect(q(CLEAR)).toBeNull();
    expect(q('.wu-input-suffix')!.textContent).toBe('%');
  });

  test('input-control: clear calls onInput with an empty string and no event, then onClear', () => {
    const calls: unknown[][] = [];
    render(
      <Input clearable value="Bay" onInput={(...args) => calls.push(['input', ...args])} onClear={(...args: unknown[]) => calls.push(['clear', ...args])} />,
    );

    fireEvent.click(q(CLEAR)!);

    expect(calls).toEqual([['input', ''], ['clear']]);
  });

  test('input-control: clearing moves focus to the input', () => {
    function Host() {
      const [value, setValue] = useState('Bay');
      return <Input clearable value={value} onInput={setValue} />;
    }
    render(<Host />);

    fireEvent.click(q(CLEAR)!);

    expect(q(CLEAR), 'the button is gone with the value').toBeNull();
    expect(document.activeElement, 'focus is on the input').toBe(input());
    expect(input().value).toBe('');
  });

  test('input-control: clear without callbacks does not throw', () => {
    render(<Input clearable value="Bay" />);

    fireEvent.click(q(CLEAR)!);

    expect(input()).not.toBeNull();
  });

  test('a controlled value follows the state the caller keeps', () => {
    function Host() {
      const [value, setValue] = useState('');
      return <Input value={value} onInput={(next) => setValue(next.toUpperCase())} />;
    }
    render(<Host />);

    fireEvent.input(input(), { target: { value: 'bay' } });

    expect(input().value).toBe('BAY');
  });

  test('valid sets the success status and invalid wins over it', () => {
    render(
      <>
        <Input valid data-test-valid="" />
        <Input valid invalid data-test-both="" />
      </>,
    );

    expect(q('[data-test-valid]')!.getAttribute('data-wu-status')).toBe('success');
    expect(q('[data-test-valid]')!.hasAttribute('aria-invalid')).toBe(false);
    expect(q('[data-test-both]')!.getAttribute('data-wu-status')).toBe('error');
    expect(q('[data-test-both]')!.getAttribute('aria-invalid')).toBe('true');
  });

  test('a ref reaches the input, as an object or a callback, and the change listener follows a new element', () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    const { rerender } = render(<Input ref={ref} onChange={onChange} />);
    expect(ref.current).toBe(input());

    let node: HTMLInputElement | null = null;
    rerender(<Input ref={(el) => void (node = el)} prefixIcon="#" onChange={onChange} />);
    expect(node).toBe(input());
    fireEvent.change(input());
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
