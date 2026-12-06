import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Input } from '../src/components/input';
import { InputGroup } from '../src/components/input-group';

const ROOT = '[data-test-wu-input-group]';
const root = () => document.querySelector<HTMLElement>(ROOT)!;
const q = (selector: string) => document.querySelector<HTMLElement>(selector);

describe('InputGroup', () => {
  test('it renders the kit root and the child control', () => {
    render(
      <InputGroup>
        <input className="wu-input" data-test-control="" />
      </InputGroup>,
    );

    expect(root().className).toBe('wu-input-group');
    expect(q(`${ROOT} > [data-test-control]`), 'the control is a direct child').not.toBeNull();
  });

  test('prepend renders an addon before the control', () => {
    render(
      <InputGroup prepend="AED">
        <input data-test-control="" />
      </InputGroup>,
    );

    const prepend = q('[data-test-wu-input-group-prepend]')!;
    expect(prepend.className).toBe('wu-input-group-text');
    expect(prepend.textContent).toBe('AED');
    expect(root().firstElementChild, 'the prepend addon comes first').toBe(prepend);
    expect(q('[data-test-wu-input-group-append]')).toBeNull();
  });

  test('append renders an addon after the control', () => {
    render(
      <InputGroup append="/ month">
        <input data-test-control="" />
      </InputGroup>,
    );

    const append = q('[data-test-wu-input-group-append]')!;
    expect(append.className).toBe('wu-input-group-text');
    expect(append.textContent).toBe('/ month');
    expect(root().lastElementChild, 'the append addon comes last').toBe(append);
    expect(q('[data-test-wu-input-group-prepend]')).toBeNull();
  });

  test('both addons surround the control', () => {
    render(
      <InputGroup prepend="AED" append=".00">
        <input data-test-control="" />
      </InputGroup>,
    );

    const parts = [...root().children].map((el) =>
      el.hasAttribute('data-test-wu-input-group-prepend') ? 'prepend' : el.hasAttribute('data-test-wu-input-group-append') ? 'append' : 'control',
    );
    expect(parts).toEqual(['prepend', 'control', 'append']);
  });

  test('empty addon values render no addon', () => {
    render(
      <InputGroup prepend="" append={null}>
        <input data-test-control="" />
      </InputGroup>,
    );

    expect(q('.wu-input-group-text')).toBeNull();
  });

  test('size adds no class or attribute, since the kit group has no sizes; the inner input carries it', () => {
    for (const [size, modifier] of Object.entries({ xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' })) {
      const { unmount } = render(
        <InputGroup size={size} prepend="AED">
          <Input size={size} />
        </InputGroup>,
      );
      expect(root().className).toBe('wu-input-group');
      expect(root().hasAttribute('size')).toBe(false);
      expect(q(`${ROOT} > .wu-input`)!.className).toBe(`wu-input ${modifier}`);
      expect(q('[data-test-wu-input-group-prepend]')!.className).toBe('wu-input-group-text');
      unmount();
    }
  });

  test('rest props land on the root and className is appended', () => {
    render(
      <InputGroup className="custom" data-test-x="1">
        <input />
      </InputGroup>,
    );

    expect(root().className).toBe('wu-input-group custom');
    expect(root().getAttribute('data-test-x')).toBe('1');
  });
});
