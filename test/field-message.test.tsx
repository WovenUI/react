import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { FieldMessage } from '../src/components/field-message';

const HINT = '[data-test-wu-field-hint]';
const ERROR = '[data-test-wu-field-error]';
const q = (selector: string) => document.querySelector<HTMLElement>(selector);
const wrap = () => q('[data-test-wrap]')!;

describe('FieldMessage', () => {
  test('without hint it renders nothing', () => {
    render(
      <div data-test-wrap="">
        <FieldMessage />
      </div>,
    );

    expect(q(HINT)).toBeNull();
    expect(q(ERROR)).toBeNull();
    expect(wrap().children).toHaveLength(0);
  });

  test('hint renders a plain kit message with hintId', () => {
    render(<FieldMessage hint="Use your legal name." hintId="hint-1" />);

    expect(q(HINT)!.textContent).toBe('Use your legal name.');
    expect(q(HINT)!.className).toBe('wu-field-message');
    expect(q(HINT)!.id).toBe('hint-1');
    expect(q(HINT)!.tagName).toBe('P');
  });

  test('status error renders the kit error message with errorId', () => {
    render(<FieldMessage hint="Required" status="error" hintId="hint-1" errorId="error-1" />);

    expect(q(ERROR)!.textContent).toBe('Required');
    expect(q(ERROR)!.className).toBe('wu-field-message error');
    expect(q(ERROR)!.id).toBe('error-1');
    expect(q(HINT)).toBeNull();
  });

  test('the message returns to a hint when the status clears', () => {
    const { rerender } = render(<FieldMessage hint="Hint" status="error" />);
    expect(q(ERROR)).not.toBeNull();

    rerender(<FieldMessage hint="Hint" status={null} />);
    expect(q(ERROR)).toBeNull();
    expect(q(HINT)!.textContent).toBe('Hint');
  });

  test('an empty hint renders nothing, whatever the status', () => {
    render(
      <div data-test-wrap="">
        <FieldMessage hint="" status="error" />
      </div>,
    );

    expect(wrap().children).toHaveLength(0);
  });

  test('status success tones the hint success', () => {
    render(<FieldMessage hint="Looks good" status="success" />);

    expect(q(HINT)!.className).toBe('wu-field-message success');
  });

  test('status warning tones the hint info, since the kit has no warning message', () => {
    render(<FieldMessage hint="Check this" status="warning" />);

    expect(q(HINT)!.className).toBe('wu-field-message info');
  });

  test('an unknown status leaves the hint untoned', () => {
    for (const status of ['nope', 'toString']) {
      const { unmount } = render(<FieldMessage hint="Hint" status={status} />);
      expect(q(HINT)!.className, `${status} is untoned`).toBe('wu-field-message');
      unmount();
    }
  });

  test('the message renders as a direct child of its wrapper', () => {
    render(
      <div data-test-wrap="">
        <FieldMessage hint="Hint" />
      </div>,
    );

    expect(q(`[data-test-wrap] > ${HINT}`)).not.toBeNull();
  });
});
