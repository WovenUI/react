import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { List, type ListEntry } from '../src/components/list';

const LIST = '[data-test-wu-list]';
const ITEM = '[data-test-wu-list-item]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);

describe('List', () => {
  test('it renders an unordered kit list with the list role', () => {
    render(<List items={['One']} />);

    expect($(`ul${LIST}`)).not.toBeNull();
    expect($(LIST)!.className).toBe('wu-list');
    expect($(LIST)!.getAttribute('role')).toBe('list');
  });

  test('ordered renders an ol with the same class and role', () => {
    render(<List ordered items={['One']} />);

    expect($(`ol${LIST}`)).not.toBeNull();
    expect($(`ul${LIST}`)).toBeNull();
    expect($(LIST)!.className).toBe('wu-list');
    expect($(LIST)!.getAttribute('role')).toBe('list');
  });

  test('compact adds the kit sm modifier in both elements', () => {
    const { unmount } = render(<List compact items={['One']} />);
    expect($(`ul${LIST}`)!.className).toBe('wu-list sm');
    unmount();

    render(<List ordered compact items={['One']} />);
    expect($(`ol${LIST}`)!.className).toBe('wu-list sm');
  });

  test('string items render as titled rows without an icon', () => {
    render(<List items={['Alpha', 'Beta']} />);

    expect(document.querySelectorAll(`li${ITEM}`)).toHaveLength(2);
    expect($(ITEM)!.className).toBe('wu-list-item');
    const titles = [...document.querySelectorAll(`${ITEM} .wu-list-body .wu-list-title`)];
    expect(titles.map((el) => el.textContent)).toEqual(['Alpha', 'Beta']);
    expect($(`${ITEM} [aria-hidden="true"]`)).toBeNull();
  });

  test('object items render their label and a hidden icon', () => {
    render(<List items={[{ label: 'Rent', icon: '★' }, { label: 'Fees' }]} />);

    const rows = document.querySelectorAll(ITEM);
    expect(rows[0]!.querySelector('[aria-hidden="true"]')!.textContent).toBe('★');
    expect(rows[0]!.querySelector('.wu-list-title')!.textContent).toBe('Rent');
    expect(rows[1]!.querySelector('[aria-hidden="true"]')).toBeNull();
    expect(rows[1]!.querySelector('.wu-list-title')!.textContent).toBe('Fees');
  });

  test('ordered lists render items the same way', () => {
    render(<List ordered items={['One', { label: 'Two', icon: '2' }]} />);

    expect(document.querySelectorAll(`ol${LIST} > li${ITEM}`)).toHaveLength(2);
    expect($(`${ITEM}:nth-child(2) [aria-hidden="true"]`)!.textContent).toBe('2');
  });

  test('a non-array items renders an empty list', () => {
    const { unmount } = render(<List items={'nope' as unknown as ListEntry[]} />);
    expect($(LIST)).not.toBeNull();
    expect($(ITEM)).toBeNull();
    unmount();

    render(<List />);
    expect($(ITEM)).toBeNull();
  });

  test('children win over items', () => {
    render(
      <List items={['Ignored']}>
        <li data-test-own="">Own</li>
      </List>,
    );

    expect($(`${LIST} > [data-test-own]`)!.textContent).toBe('Own');
    expect($(ITEM)).toBeNull();
    expect($(LIST)!.textContent).not.toContain('Ignored');
  });

  test('an ordered list renders its children too', () => {
    render(
      <List ordered>
        <li data-test-own="">Own</li>
      </List>,
    );

    expect($(`ol${LIST} > [data-test-own]`)).not.toBeNull();
  });

  test('rest props land on the list in both elements', () => {
    const { unmount } = render(<List className="custom" data-test-x="1" items={['One']} />);
    expect($(`ul${LIST}`)!.className).toBe('wu-list custom');
    expect($(`ul${LIST}`)!.getAttribute('data-test-x')).toBe('1');
    unmount();

    render(<List ordered className="custom" data-test-x="2" items={['One']} />);
    expect($(`ol${LIST}`)!.className).toBe('wu-list custom');
    expect($(`ol${LIST}`)!.getAttribute('data-test-x')).toBe('2');
  });
});
