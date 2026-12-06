import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Avatar } from '../src/components/avatar';

const AVATAR = '[data-test-wu-avatar]';
const IMAGE = '[data-test-wu-avatar-image]';
const INITIALS = '[data-test-wu-avatar-initials]';
const ICON = '[data-test-wu-avatar-icon]';
const SRC = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const avatar = () => document.querySelector<HTMLElement>(AVATAR)!;
const image = () => document.querySelector<HTMLImageElement>(IMAGE)!;

describe('Avatar', () => {
  test('src renders an image with alt and ignores initials and icon', () => {
    render(<Avatar src={SRC} alt="Amira Khan" initials="AK" icon="★" />);

    expect(image().getAttribute('src')).toBe(SRC);
    expect(image().getAttribute('alt')).toBe('Amira Khan');
    expect(document.querySelector(INITIALS)).toBeNull();
    expect(document.querySelector(ICON)).toBeNull();
    expect(avatar().hasAttribute('role'), 'an image needs no role on the root').toBe(false);
    expect(avatar().hasAttribute('aria-label')).toBe(false);
  });

  test('an image without alt gets an empty alt, never the initials', () => {
    render(<Avatar src={SRC} initials="AK" />);

    expect(image().getAttribute('alt')).toBe('');
  });

  test('initials render as text with role img and the initials as the name', () => {
    render(<Avatar initials="AM" />);

    expect(document.querySelector(INITIALS)!.textContent).toBe('AM');
    expect(document.querySelector(IMAGE)).toBeNull();
    expect(avatar().getAttribute('role')).toBe('img');
    expect(avatar().getAttribute('aria-label')).toBe('AM');
  });

  test('alt wins over initials as the accessible name', () => {
    render(<Avatar initials="AM" alt="Amira Malik" />);

    expect(avatar().getAttribute('aria-label')).toBe('Amira Malik');
  });

  test('icon renders when there is neither image nor initials, hidden from assistive technology', () => {
    render(<Avatar icon="★" alt="Starred" />);

    expect(document.querySelector(ICON)!.textContent).toBe('★');
    expect(document.querySelector(ICON)!.getAttribute('aria-hidden')).toBe('true');
    expect(avatar().getAttribute('role')).toBe('img');
    expect(avatar().getAttribute('aria-label')).toBe('Starred');
  });

  test('initials win over the icon', () => {
    render(<Avatar initials="AM" icon="★" />);

    expect(document.querySelector(INITIALS)).not.toBeNull();
    expect(document.querySelector(ICON)).toBeNull();
  });

  test('an icon without a name has no role or label', () => {
    render(<Avatar icon="★" />);

    expect(avatar().hasAttribute('role')).toBe(false);
    expect(avatar().hasAttribute('aria-label')).toBe(false);
  });

  test('nothing to show renders an empty root', () => {
    render(<Avatar />);

    expect(avatar().childElementCount).toBe(0);
  });

  test('sizes fold into sm and lg; md and unknown sizes render the default', () => {
    const cases = { xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' };
    for (const [size, modifier] of Object.entries(cases)) {
      const { unmount } = render(<Avatar size={size} initials="A" />);
      expect(avatar().className, `${size} renders ${modifier}`).toBe(`wu-avatar ${modifier}`);
      unmount();
    }
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<Avatar size={size} initials="A" />);
      expect(avatar().className, `${size} renders the default`).toBe('wu-avatar');
      unmount();
    }
  });

  test('square adds tile, and a size comes before it', () => {
    const { rerender } = render(<Avatar square size="lg" initials="SQ" />);
    expect(avatar().className).toBe('wu-avatar lg tile');

    rerender(<Avatar square={false} initials="SQ" />);
    expect(avatar().classList.contains('tile')).toBe(false);
  });

  test('status maps to the presence word and joins the accessible name', () => {
    const cases = { success: 'online', warning: 'away', danger: 'busy', secondary: 'offline', brand: 'offline', info: 'offline' };
    for (const [status, word] of Object.entries(cases)) {
      const { unmount } = render(<Avatar status={status} initials="AM" />);
      expect(avatar().getAttribute('data-status'), `${status} is ${word}`).toBe(word);
      expect(avatar().getAttribute('aria-label')).toBe(`AM, ${word}`);
      unmount();
    }
  });

  test('an unknown or missing status renders no presence dot', () => {
    const { unmount } = render(<Avatar status="toString" initials="AM" />);
    expect(avatar().hasAttribute('data-status')).toBe(false);
    expect(avatar().getAttribute('aria-label')).toBe('AM');
    unmount();

    render(<Avatar initials="AM" />);
    expect(avatar().hasAttribute('data-status')).toBe(false);
  });

  test('an image with a status carries the presence word in its alt', () => {
    render(<Avatar src={SRC} alt="Amira" status="success" />);

    expect(image().getAttribute('alt')).toBe('Amira, online');
    expect(avatar().getAttribute('data-status')).toBe('online');
  });

  test('a status alone names the avatar with the presence word', () => {
    render(<Avatar status="danger" />);

    expect(avatar().getAttribute('role')).toBe('img');
    expect(avatar().getAttribute('aria-label')).toBe('busy');
  });

  test('rest props land on the root', () => {
    render(<Avatar initials="A" className="extra" data-test-x="" />);

    expect(avatar().className).toBe('wu-avatar extra');
    expect(avatar().hasAttribute('data-test-x')).toBe(true);
  });
});
