import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { InfoRow } from '../src/components/info-row';

const ROW = '[data-test-wu-info-row]';
const LABEL = '[data-test-wu-info-row-label]';
const VALUE = '[data-test-wu-info-row-value]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;

describe('InfoRow', () => {
  test('label and value render their kit parts', () => {
    render(<InfoRow label="Rent" value="AED 1" />);

    expect($(ROW).className).toBe('wu-info-row');
    expect($(LABEL).className).toBe('wu-info-row-label');
    expect($(LABEL).textContent).toBe('Rent');
    expect($(VALUE).className).toBe('wu-info-row-value');
    expect($(VALUE).textContent).toBe('AED 1');
  });

  test('children replace value', () => {
    render(
      <InfoRow label="Rent" value="Ignored">
        <b data-test-row-block="">AED 8,500</b>
      </InfoRow>,
    );

    expect($(VALUE).textContent).toBe('AED 8,500');
    expect(document.querySelector(`${VALUE} [data-test-row-block]`)).not.toBeNull();
  });

  test('the label and value parts render even when empty', () => {
    render(<InfoRow />);

    expect($(LABEL).textContent).toBe('');
    expect($(VALUE).textContent).toBe('');
  });

  test('rest props land on its root', () => {
    render(<InfoRow label="Total" value="AED 129,600" className="total" data-test-x="" />);

    expect($(ROW).className).toBe('wu-info-row total');
    expect($(ROW).hasAttribute('data-test-x')).toBe(true);
  });
});
