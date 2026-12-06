import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { ListItem } from '../src/components/list-item';

const ITEM = '[data-test-wu-list-item]';
const MAIN = '[data-test-wu-list-item-main]';
const ACTIONS = '[data-test-wu-list-item-actions]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);

describe('ListItem', () => {
  test('it renders the kit item with main and actions', () => {
    render(
      <ListItem
        main={<span data-test-main="">Unit 1204</span>}
        actions={
          <button type="button" data-test-act="">
            Edit
          </button>
        }
      />,
    );

    expect($(`div${ITEM}`)!.className).toBe('wu-list-item flex');
    expect($(`${MAIN} [data-test-main]`)!.textContent).toBe('Unit 1204');
    expect($(MAIN)!.className).toBe('flex x-center gap-3 grow min-w-0p');
    expect($(`${ACTIONS} [data-test-act]`)!.textContent).toBe('Edit');
    expect($(ACTIONS)!.className).toBe('flex x-center gap-2');
  });

  test('main comes before actions', () => {
    render(<ListItem main={<>M</>} actions={<>A</>} />);

    const [first, second] = $(ITEM)!.children;
    expect(first!.hasAttribute('data-test-wu-list-item-main')).toBe(true);
    expect(second!.hasAttribute('data-test-wu-list-item-actions')).toBe(true);
  });

  test('only main renders no actions wrapper', () => {
    render(<ListItem main={<>M</>} />);

    expect($(MAIN)).not.toBeNull();
    expect($(ACTIONS)).toBeNull();
  });

  test('only actions renders no main wrapper', () => {
    render(<ListItem actions={<>A</>} />);

    expect($(MAIN)).toBeNull();
    expect($(ACTIONS)!.textContent).toBe('A');
  });

  test('no blocks render an empty item', () => {
    render(<ListItem />);

    expect($(ITEM)).not.toBeNull();
    expect($(ITEM)!.childElementCount).toBe(0);
  });

  test('rest props land on the item', () => {
    render(<ListItem className="custom" data-test-x="1" main={<>M</>} />);

    expect($(ITEM)!.className).toBe('wu-list-item flex custom');
    expect($(ITEM)!.getAttribute('data-test-x')).toBe('1');
  });
});
