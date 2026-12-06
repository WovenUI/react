import { render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test } from 'vitest';
import { Checkbox } from '../src/components/checkbox';
import { Field } from '../src/components/field';
import { FieldGroup, type FieldGroupApi } from '../src/components/field-group';
import { Input } from '../src/components/input';
import { Radio } from '../src/components/radio';
import { Select } from '../src/components/select';

const GROUP = '[data-test-wu-field-group]';
const q = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const all = (selector: string) => [...document.querySelectorAll<HTMLInputElement>(selector)];

describe('FieldGroup', () => {
  test('renders a fieldset with a legend and marks the radio set required', () => {
    render(
      <FieldGroup label="Payment method" required>
        <Radio name="pay" value="cash" label="Cash" />
        <Radio name="pay" value="cheque" label="Cheque" />
      </FieldGroup>,
    );

    expect(q(GROUP).tagName).toBe('FIELDSET');
    expect(q(GROUP).className).toBe('wu-field-group');
    expect(q('[data-test-wu-field-group-legend]').tagName).toBe('LEGEND');
    expect(q('[data-test-wu-field-group-legend]').className).toBe('wu-field-group-legend');
    expect(q('[data-test-wu-field-group-legend]').textContent).toBe('Payment method');
    for (const radio of all('[data-test-wu-radio-input]')) {
      expect(radio.hasAttribute('required')).toBe(true);
      expect(radio.hasAttribute('aria-required')).toBe(false);
    }
  });

  test("a radio's own required stays when the group drops required", () => {
    const ui = (required: boolean) => (
      <FieldGroup label="Payment method" required={required}>
        <input type="radio" name="pay" value="cash" required data-test-own="" />
      </FieldGroup>
    );
    const { rerender } = render(ui(true));
    expect(q('[data-test-own]').hasAttribute('required')).toBe(true);

    rerender(ui(false));
    expect(q('[data-test-own]').hasAttribute('required'), 'the group never owned it').toBe(true);
  });

  test('no label renders no legend', () => {
    render(
      <FieldGroup>
        <Checkbox label="Pool" />
      </FieldGroup>,
    );

    expect(document.querySelector('[data-test-wu-field-group-legend]')).toBeNull();
  });

  test('status reaches every child control', () => {
    const ui = (status: 'error' | null, hint: string | null) => (
      <FieldGroup label="Payment method" status={status} hint={hint}>
        <Radio name="pay" value="cash" label="Cash" />
        <Radio name="pay" value="cheque" label="Cheque" />
      </FieldGroup>
    );
    const { rerender } = render(ui('error', 'Choose a payment method'));

    const radios = all('[data-test-wu-radio-input]');
    expect(radios).toHaveLength(2);
    for (const radio of radios) {
      expect(radio.getAttribute('aria-invalid')).toBe('true');
    }
    const errorId = q('.wu-field-message.error').id;
    expect(q(GROUP).getAttribute('aria-describedby')).toBe(errorId);

    rerender(ui(null, null));
    for (const radio of radios) {
      expect(radio.hasAttribute('aria-invalid')).toBe(false);
    }
    expect(q(GROUP).hasAttribute('aria-describedby')).toBe(false);
  });

  test('the hint id describes the fieldset while the status is not error', () => {
    render(
      <FieldGroup label="Amenities" hint="Pick all that apply.">
        <Checkbox label="Pool" />
      </FieldGroup>,
    );

    expect(q(GROUP).getAttribute('aria-describedby')).toBe(q('[data-test-wu-field-hint]').id);
  });

  test('status warning marks every checkbox', () => {
    render(
      <FieldGroup label="Amenities" status="warning" hint="Pick at least one">
        <Checkbox label="Pool" />
        <Checkbox label="Gym" />
      </FieldGroup>,
    );

    for (const box of all('[data-test-wu-checkbox-input]')) {
      expect(box.getAttribute('data-wu-field-status')).toBe('warning');
      expect(box.hasAttribute('aria-invalid')).toBe(false);
    }
  });

  test('an unknown status renders no status', () => {
    render(
      <FieldGroup label="Amenities" status="danger" hint="Pick at least one">
        <Checkbox label="Pool" />
      </FieldGroup>,
    );

    expect(q('[data-test-wu-checkbox-input]').hasAttribute('data-wu-field-status')).toBe(false);
    expect(q('[data-test-wu-field-hint]').className).toBe('wu-field-message');
  });

  test('invalid and valid alias error and success on every control', () => {
    render(
      <>
        <FieldGroup label="Bad" invalid className="bad">
          <Checkbox label="Pool" />
          <Checkbox label="Gym" />
        </FieldGroup>
        <FieldGroup label="Good" valid className="good">
          <Checkbox label="Pool" />
        </FieldGroup>
      </>,
    );

    for (const box of all('.bad [data-test-wu-checkbox-input]')) {
      expect(box.getAttribute('aria-invalid')).toBe('true');
      expect(box.getAttribute('data-wu-field-status')).toBe('error');
    }
    expect(q('.good [data-test-wu-checkbox-input]').getAttribute('data-wu-field-status')).toBe('success');
    expect(q('.good [data-test-wu-checkbox-input]').hasAttribute('aria-invalid')).toBe(false);
  });

  test('the function child receives the status and the message ids', () => {
    let seen: FieldGroupApi | undefined;
    render(
      <FieldGroup label="Amenities" status="error" hint="Pick one">
        {(group) => {
          seen = group;
          return (
            <span data-test-out="" data-described={group.describedBy}>
              {[group.status, group.invalid && 'invalid', group.valid && 'valid'].filter(Boolean).join(' ')}
            </span>
          );
        }}
      </FieldGroup>,
    );

    expect(q('[data-test-out]').textContent).toBe('error invalid');
    expect(q('[data-test-out]').getAttribute('data-described')).toBe(q(GROUP).getAttribute('aria-describedby'));
    expect(seen!.errorId).toBe(q('[data-test-wu-field-error]').id);
    expect(seen!.hintId).not.toBe(seen!.errorId);
  });

  test("a control inside a nested field takes that field's required marker, not the group's", () => {
    render(
      <FieldGroup label="Contact" required>
        <input data-test-direct="" />
        <Field label="Note">
          <input data-test-nested="" />
        </Field>
      </FieldGroup>,
    );

    expect(q('[data-test-direct]').getAttribute('aria-required')).toBe('true');
    expect(q('[data-test-nested]').hasAttribute('aria-required')).toBe(false);
  });

  test('required reaches a select and a combobox as aria-required, and dropping it removes it', () => {
    const ui = (required: boolean) => (
      <FieldGroup label="Kind" required={required}>
        <Select options={['A']} />
        <div role="combobox" tabIndex={0} data-test-combo="" />
      </FieldGroup>
    );
    const { rerender } = render(ui(true));
    expect(q('select').getAttribute('aria-required')).toBe('true');
    expect(q('[data-test-combo]').getAttribute('aria-required')).toBe('true');

    rerender(ui(false));
    expect(q('select').hasAttribute('aria-required')).toBe(false);
    expect(q('[data-test-combo]').hasAttribute('aria-required')).toBe(false);
  });

  test('dropping required removes the native required it set on radios', () => {
    const ui = (required: boolean) => (
      <FieldGroup label="Payment method" required={required}>
        <Radio name="pay" value="cash" label="Cash" />
        <Radio name="pay" value="cheque" label="Cheque" />
      </FieldGroup>
    );
    const { rerender } = render(ui(true));
    expect(q('[data-test-wu-radio-input]').hasAttribute('required')).toBe(true);

    rerender(ui(false));
    for (const radio of all('[data-test-wu-radio-input]')) {
      expect(radio.hasAttribute('required')).toBe(false);
    }
  });

  test('a radio the caller made required keeps it when the group is not required', () => {
    render(
      <FieldGroup label="Payment method">
        <input type="radio" name="pay" required data-test-own="" />
      </FieldGroup>,
    );

    expect(q('[data-test-own]').hasAttribute('required')).toBe(true);
  });

  test('a control that gains its own status drops the aria-invalid the group wrote', () => {
    const ui = (groupStatus: 'error' | 'success', inputStatus?: 'warning') => (
      <FieldGroup label="Rent" status={groupStatus}>
        <Input status={inputStatus} />
      </FieldGroup>
    );
    const { rerender } = render(ui('error'));
    expect(q('[data-test-wu-input]').getAttribute('aria-invalid')).toBe('true');
    expect(q('[data-test-wu-input]').getAttribute('data-wu-field-status')).toBe('error');

    rerender(ui('success', 'warning'));
    expect(q('[data-test-wu-input]').getAttribute('data-wu-status')).toBe('warning');
    expect(q('[data-test-wu-input]').hasAttribute('aria-invalid')).toBe(false);
    expect(q('[data-test-wu-input]').hasAttribute('data-wu-field-status')).toBe(false);
  });

  test('rest props and a ref land on the fieldset', () => {
    const ref = createRef<HTMLFieldSetElement>();
    render(
      <FieldGroup label="Amenities" ref={ref} className="extra" data-test-x="1">
        <Checkbox label="Pool" />
      </FieldGroup>,
    );

    expect(ref.current).toBe(q(GROUP));
    expect(q(GROUP).className).toBe('wu-field-group extra');
    expect(q(GROUP).getAttribute('data-test-x')).toBe('1');
  });
});
