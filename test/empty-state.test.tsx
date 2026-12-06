import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { EmptyState } from '../src/components/empty-state';

const ROOT = '[data-test-wu-empty-state]';
const ICON = '[data-test-wu-empty-state-icon]';
const TITLE = '[data-test-wu-empty-state-title]';
const DESCRIPTION = '[data-test-wu-empty-state-description]';
const ACTIONS = '[data-test-wu-empty-state-actions]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);

describe('EmptyState', () => {
  test('an empty call renders only the kit root', () => {
    render(<EmptyState />);

    expect($(ROOT)!.className).toBe('wu-empty-state');
    expect($(ICON)).toBeNull();
    expect($(TITLE)).toBeNull();
    expect($(DESCRIPTION)).toBeNull();
    expect($(ACTIONS)).toBeNull();
  });

  test('title and description render their kit parts', () => {
    render(<EmptyState title="No leases" description="Add the first lease." />);

    expect($(TITLE)!.textContent).toBe('No leases');
    expect($(TITLE)!.className).toBe('wu-empty-state-title');
    expect($(DESCRIPTION)!.textContent).toBe('Add the first lease.');
    expect($(DESCRIPTION)!.className).toBe('wu-empty-state-text');
    expect($(ROOT)!.hasAttribute('title'), 'title is not the native attribute').toBe(false);
  });

  test('icon renders a decorative icon slot', () => {
    render(<EmptyState icon="📄" />);

    expect($(ICON)!.textContent).toBe('📄');
    expect($(ICON)!.className).toBe('wu-empty-state-icon');
    expect($(ICON)!.getAttribute('aria-hidden')).toBe('true');
  });

  test('an empty icon string renders no slot', () => {
    render(<EmptyState icon="" />);

    expect($(ICON)).toBeNull();
  });

  test('a node passed as icon is the icon block', () => {
    render(<EmptyState icon={<svg data-test-svg="" />} />);

    expect(document.querySelectorAll(ICON)).toHaveLength(1);
    expect($(`${ICON} [data-test-svg]`)).not.toBeNull();
    expect($(ICON)!.getAttribute('aria-hidden')).toBe('true');
  });

  test('actions render in the kit actions row', () => {
    render(
      <EmptyState
        title="No leases"
        actions={
          <button type="button" data-test-action="">
            Add lease
          </button>
        }
      />,
    );

    expect($(ACTIONS)!.className).toBe('wu-empty-state-actions');
    expect($(`${ACTIONS} [data-test-action]`)!.textContent).toBe('Add lease');
  });

  test('sm and xs render the kit sm modifier', () => {
    for (const size of ['sm', 'xs']) {
      const { unmount } = render(<EmptyState size={size} />);
      expect($(ROOT)!.className, `${size} renders sm`).toBe('wu-empty-state sm');
      unmount();
    }
  });

  test('md, lg, xl and unknown sizes render the default', () => {
    for (const size of ['md', 'lg', 'xl', 'huge']) {
      const { unmount } = render(<EmptyState size={size} />);
      expect($(ROOT)!.className, `${size} renders the default`).toBe('wu-empty-state');
      unmount();
    }
  });

  test('bordered maps to the kit dashed modifier both ways', () => {
    const { rerender } = render(<EmptyState size="sm" bordered />);
    expect($(ROOT)!.className).toBe('wu-empty-state sm dashed');

    rerender(<EmptyState size="sm" bordered={false} />);
    expect($(ROOT)!.className).toBe('wu-empty-state sm');
  });

  test('parts render in icon, title, description, actions order', () => {
    render(<EmptyState icon="i" title="T" description="D" actions="A" />);

    const classes = [...$(ROOT)!.children].map((el) => el.className);
    expect(classes).toEqual(['wu-empty-state-icon', 'wu-empty-state-title', 'wu-empty-state-text', 'wu-empty-state-actions']);
  });

  test('rest props land on the root', () => {
    render(<EmptyState className="extra" data-test-x="" />);

    expect($(ROOT)!.className).toBe('wu-empty-state extra');
    expect($(ROOT)!.hasAttribute('data-test-x')).toBe(true);
  });
});
