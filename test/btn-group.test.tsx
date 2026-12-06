import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { BtnGroup } from '../src/components/btn-group';
import { Button } from '../src/components/button';

const GROUP = '[data-test-wu-btn-group]';
const group = () => document.querySelector<HTMLElement>(GROUP)!;

describe('BtnGroup', () => {
  test('without attached it renders a spaced inline row from core utilities', () => {
    render(<BtnGroup />);

    expect(group().className).toBe('flex inline x-center gap-2');
    expect(group().classList.contains('wu-btn-group')).toBe(false);
  });

  test('attached renders the kit wu-btn-group bar', () => {
    render(<BtnGroup attached />);

    expect(group().className).toBe('wu-btn-group');
  });

  test('attached false renders the spaced row', () => {
    render(<BtnGroup attached={false} />);

    expect(group().className).toBe('flex inline x-center gap-2');
  });

  test('children render the buttons in order', () => {
    render(
      <BtnGroup attached>
        <Button text="Day" />
        <Button active text="Week" />
        <Button text="Month" />
      </BtnGroup>,
    );

    const buttons = [...document.querySelectorAll(`${GROUP} [data-test-wu-button]`)];
    expect(buttons.map((button) => button.textContent)).toEqual(['Day', 'Week', 'Month']);
    expect(buttons[1]!.getAttribute('aria-pressed'), 'the active button keeps its state').toBe('true');
  });

  test('rest props land on the group element', () => {
    render(<BtnGroup role="group" className="extra" data-test-x="" />);

    expect(group().className).toBe('flex inline x-center gap-2 extra');
    expect(group().hasAttribute('data-test-x')).toBe(true);
    expect(group().getAttribute('role')).toBe('group');
  });
});
