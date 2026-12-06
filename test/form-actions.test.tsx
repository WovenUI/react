import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { FormActions } from '../src/components/form-actions';

const ROOT = '[data-test-wu-form-actions]';
const root = () => document.querySelector<HTMLElement>(ROOT)!;

describe('FormActions', () => {
  test('it renders the kit row by default', () => {
    render(<FormActions />);

    expect(root().className).toBe('wu-form-actions');
  });

  test('align end adds the kit trailing modifier', () => {
    render(<FormActions align="end" />);

    expect(root().className).toBe('wu-form-actions trailing');
  });

  test('align between adds the core flex between utilities', () => {
    render(<FormActions align="between" />);

    expect(root().className).toBe('wu-form-actions flex between');
  });

  test('start and unknown alignments render the default', () => {
    for (const align of ['start', 'center', 'nope']) {
      const { unmount } = render(<FormActions align={align} />);
      expect(root().className, `${align} renders the default`).toBe('wu-form-actions');
      unmount();
    }
  });

  test('children render the actions', () => {
    render(
      <FormActions>
        <button type="button" data-test-cancel="">
          Cancel
        </button>
        <button type="submit" data-test-save="">
          Save
        </button>
      </FormActions>,
    );

    expect(document.querySelector(`${ROOT} [data-test-cancel]`)!.textContent).toBe('Cancel');
    expect(document.querySelector(`${ROOT} [data-test-save]`)!.textContent).toBe('Save');
  });

  test('rest props land on the root', () => {
    render(<FormActions align="end" className="extra" data-test-x="" />);

    expect(root().className).toBe('wu-form-actions trailing extra');
    expect(root().hasAttribute('data-test-x')).toBe(true);
  });
});
