import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { DescList, type DescListItem } from '../src/components/desc-list';
import { InfoRow } from '../src/components/info-row';

const LIST = '[data-test-wu-desc-list]';
const GROUP = '[data-test-wu-desc-list-group]';
const list = () => document.querySelector<HTMLElement>(LIST)!;

describe('DescList', () => {
  test('it renders a native dl with the kit class', () => {
    render(<DescList />);

    expect(list().tagName).toBe('DL');
    expect(list().className).toBe('wu-desc-list');
  });

  test('items render one div with a dt and a dd per entry, in order', () => {
    const items = [
      { term: 'Tenant', description: 'Ahmed Khalid' },
      { term: 'Rent', description: 'AED 8,500' },
    ];
    render(<DescList items={items} />);

    expect(document.querySelectorAll(`${LIST} > div${GROUP}`)).toHaveLength(2);
    const groups = document.querySelectorAll(GROUP);
    expect(groups[0]!.querySelector('dt[data-test-wu-desc-list-term]')!.textContent).toBe('Tenant');
    expect(groups[0]!.querySelector('dd[data-test-wu-desc-list-description]')!.textContent).toBe('Ahmed Khalid');
    expect(groups[1]!.querySelector('dt')!.textContent).toBe('Rent');
    expect(groups[1]!.querySelector('dd')!.textContent).toBe('AED 8,500');
    expect(groups[0]!.hasAttribute('class'), 'groups carry no class').toBe(false);
  });

  test('items that is not an array renders no groups', () => {
    for (const items of [undefined, null, 'x', { term: 'a' }]) {
      const { unmount } = render(<DescList items={items as unknown as DescListItem[]} />);
      expect(document.querySelector(GROUP), `${JSON.stringify(items)} renders nothing`).toBeNull();
      unmount();
    }
  });

  test('horizontal adds the kit horizontal modifier both ways', () => {
    const { rerender } = render(<DescList horizontal />);
    expect(list().className).toBe('wu-desc-list horizontal');

    rerender(<DescList horizontal={false} />);
    expect(list().className).toBe('wu-desc-list');
  });

  test('children replace items rendering', () => {
    render(
      <DescList items={[{ term: 'Ignored', description: 'Ignored' }]}>
        <div data-test-custom="">
          <dt>Status</dt>
          <dd>Active</dd>
        </div>
      </DescList>,
    );

    expect(document.querySelector(GROUP)).toBeNull();
    expect(document.querySelector(`${LIST} [data-test-custom] dt`)!.textContent).toBe('Status');
    expect(document.querySelector(`${LIST} [data-test-custom] dd`)!.textContent).toBe('Active');
  });

  test('info rows render inside the list children', () => {
    render(
      <DescList>
        <InfoRow label="Tenant" value="Ahmed Khalid" />
        <InfoRow label="Lease ends">
          <span data-test-row-block="">42 days left</span>
        </InfoRow>
      </DescList>,
    );

    const rows = document.querySelectorAll(`${LIST} [data-test-wu-info-row]`);
    expect(rows).toHaveLength(2);
    expect(rows[0]!.querySelector('[data-test-wu-info-row-label]')!.textContent).toBe('Tenant');
    expect(rows[0]!.querySelector('[data-test-wu-info-row-value]')!.textContent).toBe('Ahmed Khalid');
    expect(rows[1]!.querySelector('[data-test-wu-info-row-value] [data-test-row-block]')!.textContent).toBe('42 days left');
  });

  test('rest props land on the dl, kit layout classes included', () => {
    render(<DescList horizontal className="bordered" data-test-x="" />);

    expect(list().className).toBe('wu-desc-list horizontal bordered');
    expect(list().hasAttribute('data-test-x')).toBe(true);
  });
});
