import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Avatar } from '../src/components/avatar';
import { AvatarGroup } from '../src/components/avatar-group';

const GROUP = '[data-test-wu-avatar-group]';
const group = () => document.querySelector<HTMLElement>(GROUP)!;

describe('AvatarGroup', () => {
  test('it renders the kit group class', () => {
    render(<AvatarGroup />);

    expect(group().className).toBe('wu-avatar-group');
  });

  test('children render the avatars inside the group, in order', () => {
    render(
      <AvatarGroup>
        <Avatar initials="AM" />
        <Avatar initials="SQ" />
        <Avatar initials="+3" />
      </AvatarGroup>,
    );

    expect(document.querySelectorAll(`${GROUP} [data-test-wu-avatar]`)).toHaveLength(3);
    const items = [...document.querySelectorAll(`${GROUP} [data-test-wu-avatar-initials]`)];
    expect(items.map((item) => item.textContent)).toEqual(['AM', 'SQ', '+3']);
  });

  test('rest props land on the root, a group role and label included', () => {
    render(
      <AvatarGroup role="group" aria-label="Assignees" className="extra" data-test-x="">
        <Avatar initials="AM" />
      </AvatarGroup>,
    );

    expect(group().className).toBe('wu-avatar-group extra');
    expect(group().hasAttribute('data-test-x')).toBe(true);
    expect(group().getAttribute('role')).toBe('group');
    expect(group().getAttribute('aria-label')).toBe('Assignees');
  });
});
