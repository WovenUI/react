import { fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test } from 'vitest';
import { Checkbox } from '../src/components/checkbox';
import { Field, type FieldApi } from '../src/components/field';
import { Input } from '../src/components/input';
import { Select } from '../src/components/select';
import { Textarea } from '../src/components/textarea';

const LABEL = '.wu-field-label';
const q = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const input = () => q<HTMLInputElement>('input');
const errorId = () => document.querySelector('.wu-field-message.error')?.id;
const hintId = () => document.querySelector('[data-test-wu-field-hint]')?.id;

describe('Field', () => {
  test('the label points at the child native control', () => {
    render(
      <Field label="Bank Name">
        <input type="text" />
      </Field>,
    );

    expect(input().id, 'the control gets an id').not.toBe('');
    expect(q(LABEL).getAttribute('for')).toBe(input().id);
  });

  test('hint passed as undefined adds the kit reserve-space class', () => {
    render(
      <Field label="Name" hint={undefined}>
        <Input />
      </Field>,
    );

    expect(q('[data-test-wu-field]').classList.contains('reserve-space')).toBe(true);
    expect(document.querySelector('.wu-field-message'), 'an empty hint renders no message').toBeNull();
  });

  test('hint passed with a message adds the kit reserve-space class', () => {
    render(
      <Field label="Name" hint="Enter a name">
        <Input />
      </Field>,
    );

    expect(q('[data-test-wu-field]').classList.contains('reserve-space')).toBe(true);
  });

  test('without hint the kit reserve-space class is omitted', () => {
    render(
      <Field label="Name">
        <Input />
      </Field>,
    );

    expect(q('[data-test-wu-field]').className).toBe('wu-field');
  });

  test('an id the caller already set is kept', () => {
    render(
      <Field label="Amount">
        <input type="text" id="my-own-id" />
      </Field>,
    );

    expect(input().id).toBe('my-own-id');
    expect(q(LABEL).getAttribute('for'), 'the label follows the caller id').toBe('my-own-id');
  });

  test('a non-native control is labeled by reference', () => {
    render(
      <Field label="Property">
        <button type="button" role="combobox">
          Select a property...
        </button>
      </Field>,
    );

    expect(q('button').getAttribute('aria-labelledby')).toBe(q(LABEL).id);
    expect(q(LABEL).hasAttribute('for'), 'no dangling for on a non-native control').toBe(false);
  });

  test('a control that already carries its own label is left alone', () => {
    render(
      <Field label="Property">
        <button type="button" role="combobox" aria-label="Pick one">
          x
        </button>
      </Field>,
    );

    expect(q('button').getAttribute('aria-label')).toBe('Pick one');
    expect(q('button').hasAttribute('aria-labelledby')).toBe(false);
  });

  test('tooltip renders the help button and popover, which never stand in for the control', () => {
    render(
      <Field label="Property" tooltip="Pick the property this belongs to.">
        <button type="button" role="combobox">
          Select a property...
        </button>
      </Field>,
    );

    const control = q('[role="combobox"]');
    const info = q('[data-test-wu-field-help]');
    const popover = q('[data-test-wu-field-help-popover]');
    expect(control.getAttribute('aria-labelledby')).toBe(q(LABEL).id);
    expect(info.hasAttribute('aria-labelledby'), 'the help button keeps its own name').toBe(false);
    expect(info.getAttribute('aria-label')).toBe('More information about Property');
    expect(info.className).toBe('wu-field-help');
    expect(info.parentElement!.className).toBe('wu-field-label-row');
    expect(info.getAttribute('popovertarget')).toBe(popover.id);
    expect(popover.hasAttribute('popover')).toBe(true);
    expect(popover.className).toBe('wu-popover');
    expect(popover.textContent).toBe('Pick the property this belongs to.');
  });

  test('a field with no control renders without wiring', () => {
    render(
      <Field label="Note" hint="Read only">
        <span>Text</span>
      </Field>,
    );

    expect(q(LABEL).hasAttribute('for')).toBe(false);
  });

  test('a field with no label renders and wires nothing', () => {
    render(
      <Field>
        <input type="text" />
      </Field>,
    );

    expect(q('[data-test-wu-field]')).not.toBeNull();
    expect(document.querySelector(LABEL)).toBeNull();
    expect(input().hasAttribute('id')).toBe(false);
  });

  test('placeholder without label floats as the label', () => {
    render(
      <Field placeholder="Property name">
        <input type="text" />
      </Field>,
    );

    expect(q('[data-test-wu-field]').classList.contains('floating')).toBe(true);
    expect(q(LABEL).textContent).toBe('Property name');
    expect(input().getAttribute('placeholder')).toBe(' ');
  });

  test('hint describes the control and status error turns it into the error', () => {
    const { rerender } = render(
      <Field label="Email" hint="We never share it." status={null}>
        <input type="email" />
      </Field>,
    );

    const hint = q('[data-test-wu-field-hint]');
    expect(hint.textContent).toBe('We never share it.');
    expect(input().getAttribute('aria-describedby')).toBe(hint.id);
    expect(input().hasAttribute('aria-invalid')).toBe(false);

    rerender(
      <Field label="Email" hint="Enter a valid email" status="error">
        <input type="email" />
      </Field>,
    );

    const error = q('[data-test-wu-field-error]');
    expect(error.textContent).toBe('Enter a valid email');
    expect(document.querySelector('[data-test-wu-field-hint]')).toBeNull();
    expect(input().getAttribute('aria-describedby')).toBe(error.id);
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().getAttribute('data-wu-field-status')).toBe('error');
  });

  test("a control's own aria-invalid stays when the field error comes and goes", () => {
    const { rerender } = render(
      <Field label="Email" status="error">
        <input type="email" aria-invalid="true" />
      </Field>,
    );
    expect(input().getAttribute('aria-invalid')).toBe('true');

    rerender(
      <Field label="Email">
        <input type="email" aria-invalid="true" />
      </Field>,
    );
    expect(input().getAttribute('aria-invalid'), 'the field never owned it').toBe('true');
  });

  test('status warning and success tone the message without aria-invalid', () => {
    const { rerender } = render(
      <Field label="Rent" status="warning" hint="Check the amount">
        <input type="text" />
      </Field>,
    );

    expect(input().getAttribute('data-wu-field-status')).toBe('warning');
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    expect(q('[data-test-wu-field-hint]').className).toBe('wu-field-message info');

    rerender(
      <Field label="Rent" status="success" hint="Check the amount">
        <input type="text" />
      </Field>,
    );
    expect(input().getAttribute('data-wu-field-status')).toBe('success');
    expect(q('[data-test-wu-field-hint]').className).toBe('wu-field-message success');
  });

  test('an unknown status renders no status', () => {
    render(
      <Field label="Rent" status="danger" hint="Check the amount">
        <input type="text" />
      </Field>,
    );

    expect(input().hasAttribute('data-wu-field-status')).toBe(false);
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    expect(q('[data-test-wu-field-hint]').className).toBe('wu-field-message');
  });

  test('invalid tones the message as an error', () => {
    render(
      <Field label="Rent" invalid hint="Enter a rent">
        <input type="text" />
      </Field>,
    );

    expect(q('[data-test-wu-field-error]').className).toBe('wu-field-message error');
    expect(input().getAttribute('aria-invalid')).toBe('true');
  });

  test('invalid and valid alias error and success', () => {
    render(
      <>
        <Field label="Bad" invalid>
          <input type="text" className="bad" />
        </Field>
        <Field label="Good" valid>
          <input type="text" className="good" />
        </Field>
      </>,
    );

    expect(q('.bad').getAttribute('aria-invalid')).toBe('true');
    expect(q('.bad').getAttribute('data-wu-field-status')).toBe('error');
    expect(q('.good').getAttribute('data-wu-field-status')).toBe('success');
    expect(q('.good').hasAttribute('aria-invalid')).toBe(false);
  });

  test('required sets aria-required on the control', () => {
    render(
      <Field label="Name" required>
        <input type="text" />
      </Field>,
    );

    expect(input().getAttribute('aria-required')).toBe('true');
  });

  test('horizontal adds the kit modifier, ignored in floating mode', () => {
    render(
      <>
        <Field label="Name" horizontal className="static">
          <input type="text" />
        </Field>
        <Field placeholder="Name" horizontal className="float">
          <input type="text" />
        </Field>
      </>,
    );

    expect(q('.static').className).toBe('wu-field horizontal static');
    expect(q('.float').classList.contains('floating')).toBe(true);
    expect(q('.float').classList.contains('horizontal')).toBe(false);
  });

  test('rest props and a ref land on the wu-field element', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Field label="Name" ref={ref} id="name-field" data-test-x="1">
        <input type="text" />
      </Field>,
    );

    expect(ref.current).toBe(q('[data-test-wu-field]'));
    expect(ref.current!.id).toBe('name-field');
    expect(ref.current!.getAttribute('data-test-x')).toBe('1');
  });

  // field floating label
  test('floating: placeholder without label renders one label wired to the control', () => {
    render(
      <Field placeholder="Property name">
        <Input />
      </Field>,
    );

    expect(q('[data-test-wu-field]').classList.contains('floating')).toBe(true);
    expect(document.querySelectorAll(LABEL)).toHaveLength(1);
    expect(q(LABEL).tagName).toBe('LABEL');
    expect(q(LABEL).textContent).toBe('Property name');
    expect(input().id).not.toBe('');
    expect(q(LABEL).getAttribute('for')).toBe(input().id);
    expect(input().getAttribute('placeholder')).toBe(' ');
  });

  test('floating: label keeps the static label', () => {
    render(
      <Field label="Name" placeholder="Ignored">
        <Input placeholder="Jane" />
      </Field>,
    );

    expect(q(LABEL).textContent).toBe('Name');
    expect(q('[data-test-wu-field]').classList.contains('floating')).toBe(false);
    expect(input().getAttribute('placeholder')).toBe('Jane');
  });

  test('floating: a select gets the label and a space placeholder option from the function child', () => {
    const options = [
      { value: 'villa', label: 'Villa' },
      { value: 'flat', label: 'Flat' },
    ];
    render(<Field placeholder="Kind">{(f) => <Select options={options} placeholder={f.placeholder} />}</Field>);

    const control = q<HTMLSelectElement>('select');
    expect(q(LABEL).getAttribute('for')).toBe(control.id);
    expect(control.value, 'the empty placeholder option is selected').toBe('');
    expect(control.options[0]!.textContent).toBe(' ');
  });

  test('floating: a textarea gets the floating label', () => {
    render(
      <Field placeholder="Notes">
        <Textarea />
      </Field>,
    );

    const control = q('textarea');
    expect(q(LABEL).getAttribute('for')).toBe(control.id);
    expect(control.getAttribute('placeholder')).toBe(' ');
  });

  test('floating: the placeholder survives typing and values set in code', () => {
    const { rerender } = render(
      <Field placeholder="Name">
        <Input value="" onInput={() => {}} />
      </Field>,
    );
    fireEvent.input(input(), { target: { value: 'Jane' } });
    rerender(
      <Field placeholder="Name">
        <Input value="Jane" onInput={() => {}} />
      </Field>,
    );

    expect(input().value).toBe('Jane');
    expect(input().getAttribute('placeholder')).toBe(' ');
  });

  test('floating: a custom control is not given a placeholder', () => {
    render(
      <Field placeholder="Status">
        <button type="button" role="combobox">
          Open
        </button>
      </Field>,
    );

    expect(q('button').getAttribute('aria-labelledby')).toBe(q(LABEL).id);
    expect(q('button').hasAttribute('placeholder')).toBe(false);
  });

  // field status
  test('status: no status leaves the control unmarked', () => {
    render(
      <Field label="Name">
        <Input />
      </Field>,
    );

    expect(input().hasAttribute('aria-invalid')).toBe(false);
    expect(input().hasAttribute('data-wu-field-status')).toBe(false);
    expect(input().hasAttribute('aria-describedby')).toBe(false);
    expect(document.querySelector('.wu-field-message')).toBeNull();
  });

  test('status: error marks the control invalid and describes it', () => {
    render(
      <Field label="Rent" status="error" hint="Enter a rent greater than 0">
        <Input />
      </Field>,
    );

    const id = errorId();
    expect(id).toBeTruthy();
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().getAttribute('aria-describedby')).toBe(id);
    expect(q('[data-test-wu-field-error]').textContent).toBe('Enter a rent greater than 0');
    expect(q('[data-test-wu-field-error]').className).toBe('wu-field-message error');
    expect(document.querySelector('[data-test-wu-field-hint]'), 'the one message renders as the error').toBeNull();
  });

  test('status: aria-describedby lists the hint id before a caller id', () => {
    render(
      <Field label="Rent" hint="Whole dirhams">
        <input type="text" aria-describedby="caller-note" />
      </Field>,
    );

    expect(input().getAttribute('aria-describedby')).toBe(`${hintId()} caller-note`);
  });

  test('status: the wiring follows status, hint and required as they change', () => {
    const ui = (status: 'error' | null, required: boolean) => (
      <Field label="Rent" hint="Whole dirhams" status={status} required={required}>
        <Input />
      </Field>
    );
    const { rerender } = render(ui(null, false));

    const hint = hintId();
    expect(input().getAttribute('aria-describedby')).toBe(hint);
    expect(input().hasAttribute('aria-invalid')).toBe(false);

    rerender(ui('error', true));
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().getAttribute('aria-describedby')).toBe(errorId());
    expect(input().getAttribute('aria-required')).toBe('true');

    rerender(ui(null, false));
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    expect(input().getAttribute('aria-describedby')).toBe(hint);
    expect(input().hasAttribute('aria-required')).toBe(false);
  });

  test('status: dropping the hint removes aria-describedby', () => {
    const { rerender } = render(
      <Field label="Rent" hint="Whole dirhams">
        <Input />
      </Field>,
    );
    rerender(
      <Field label="Rent">
        <Input />
      </Field>,
    );

    expect(input().hasAttribute('aria-describedby')).toBe(false);
  });

  test('status: an explicit control status wins over the field', () => {
    render(
      <Field label="Rent" status="error" hint="Enter a rent">
        <Input status="success" />
      </Field>,
    );

    expect(input().getAttribute('data-wu-status')).toBe('success');
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    expect(input().hasAttribute('data-wu-field-status')).toBe(false);
  });

  test('status: reaches a checkbox and a select', () => {
    render(
      <>
        <Field label="Agree" status="error" hint="Accept the terms to continue">
          <Checkbox label="I agree" />
        </Field>
        <Field label="Kind" status="error" hint="Choose a kind">
          <Select options={['One', 'Two']} />
        </Field>
      </>,
    );

    expect(q('[data-test-wu-checkbox-input]').getAttribute('aria-invalid')).toBe('true');
    expect(q('[data-test-wu-select]').getAttribute('aria-invalid')).toBe('true');
  });

  test('status: the function child receives the status and message ids', () => {
    let seen: FieldApi | undefined;
    render(
      <Field label="Rent" status="error" hint="Enter a rent" required>
        {(f) => {
          seen = f;
          return (
            <span data-test-out="">
              {f.status} {String(f.invalid)} {f.describedBy}
            </span>
          );
        }}
      </Field>,
    );

    expect(q('[data-test-out]').textContent).toBe(`error true ${errorId()}`);
    expect(seen).toMatchObject({ valid: false, required: true, labelId: q(LABEL).id, placeholder: undefined });
    expect(seen!.hintId).not.toBe(seen!.errorId);
    expect(seen!.controlId).toMatch(/^wu-field-control-/);
  });

  test('status: the function child gets the floating label id and no describedBy without a hint', () => {
    let seen: FieldApi | undefined;
    render(
      <Field placeholder="Kind" valid>
        {(f) => {
          seen = f;
          return null;
        }}
      </Field>,
    );

    expect(seen).toMatchObject({ status: 'success', valid: true, invalid: false, required: false, describedBy: undefined, placeholder: ' ' });
    expect(seen!.labelId).toBe(q(LABEL).id);
    expect(seen!.labelId).toMatch(/^wu-field-float-label-/);
  });
});
