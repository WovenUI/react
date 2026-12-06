import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Stat } from '../src/components/stat';

const STAT = '[data-test-wu-stat]';
const ICON = '[data-test-wu-stat-icon]';
const LABEL = '[data-test-wu-stat-label]';
const VALUE = '[data-test-wu-stat-value]';
const DELTA = '[data-test-wu-stat-delta]';
const CONTENT = '[data-test-wu-stat-content]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);

describe('Stat', () => {
  test('without href it renders a div with the kit stat class', () => {
    render(<Stat value="12" />);

    expect($(STAT)!.tagName).toBe('DIV');
    expect($(STAT)!.className).toBe('wu-stat');
  });

  test('sizes fold into sm and lg', () => {
    const cases = { xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' };
    for (const [size, modifier] of Object.entries(cases)) {
      const { unmount } = render(<Stat size={size} value="1" />);
      expect($(STAT)!.className, `${size} renders ${modifier}`).toBe(`wu-stat ${modifier}`);
      unmount();
    }
  });

  test('md and unknown sizes render the default stat', () => {
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<Stat size={size} value="1" />);
      expect($(STAT)!.className, `${size} renders the default`).toBe('wu-stat');
      unmount();
    }
  });

  test('href renders an anchor with the same body', () => {
    render(<Stat href="/reports" label="Rent" value="9" />);

    expect($(`a${STAT}`)!.getAttribute('href')).toBe('/reports');
    expect($(`a${STAT}`)!.className).toBe('wu-stat');
    expect($(`a${STAT} ${LABEL}`)!.textContent).toBe('Rent');
    expect($(`a${STAT} ${VALUE}`)!.textContent).toBe('9');
  });

  test('rest props land on the root in every mode', () => {
    render(
      <>
        <Stat value="1" className="extra" data-test-x="div" />
        <Stat href="/r" value="1" className="extra" data-test-x="a" target="_blank" />
      </>,
    );

    for (const mode of ['div', 'a']) {
      expect($(`${STAT}[data-test-x="${mode}"]`)!.className, `${mode} takes the class`).toBe('wu-stat extra');
    }
    expect($(`${STAT}[data-test-x="a"]`)!.getAttribute('target')).toBe('_blank');
  });

  // stat-inner: the shared body of the div and anchor modes.
  test('stat-inner: value always renders in the kit value part', () => {
    render(<Stat value="1,200" />);

    expect($(VALUE)!.className).toBe('wu-stat-value');
    expect($(VALUE)!.textContent).toBe('1,200');
  });

  test('stat-inner: a numeric value renders, 0 included', () => {
    render(<Stat value={0} />);

    expect($(VALUE)!.textContent).toBe('0');
  });

  test('stat-inner: the value part renders even without value', () => {
    render(<Stat />);

    expect($(VALUE)).not.toBeNull();
    expect($(VALUE)!.textContent).toBe('');
  });

  test('stat-inner: label renders the kit label part, and is absent without it', () => {
    const { unmount } = render(<Stat label="Collected" value="1" />);
    expect($(LABEL)!.className).toBe('wu-stat-label');
    expect($(LABEL)!.textContent).toBe('Collected');
    unmount();

    render(<Stat value="1" />);
    expect($(LABEL)).toBeNull();
  });

  test('stat-inner: delta renders the kit delta part, and is absent without it', () => {
    const { unmount } = render(<Stat delta="+4%" value="1" />);
    expect($(DELTA)!.className).toBe('wu-stat-delta');
    expect($(DELTA)!.textContent).toBe('+4%');
    unmount();

    render(<Stat value="1" />);
    expect($(DELTA)).toBeNull();
  });

  test('stat-inner: variant success and danger color the delta', () => {
    for (const variant of ['success', 'danger']) {
      const { unmount } = render(<Stat variant={variant} delta="+1" value="1" />);
      expect($(DELTA)!.className, `${variant} reaches the delta`).toBe(`wu-stat-delta ${variant}`);
      expect($(STAT)!.className, `${variant} stays off the root`).toBe('wu-stat');
      unmount();
    }
  });

  test('stat-inner: other and unknown variants leave the delta plain', () => {
    for (const variant of ['brand', 'warning', 'info', 'nope']) {
      const { unmount } = render(<Stat variant={variant} delta="+1" value="1" />);
      expect($(DELTA)!.className, `${variant} renders the default delta`).toBe('wu-stat-delta');
      unmount();
    }
  });

  test('stat-inner: icon renders a hidden icon span', () => {
    render(<Stat icon="$" value="1" />);

    expect($(ICON)!.textContent).toBe('$');
    expect($(ICON)!.getAttribute('aria-hidden')).toBe('true');
  });

  test('stat-inner: no icon span without icon, or with an empty one', () => {
    const { unmount } = render(<Stat value="1" />);
    expect($(ICON)).toBeNull();
    unmount();

    render(<Stat icon="" value="1" />);
    expect($(ICON)).toBeNull();
  });

  test('stat-inner: a node passed as icon is the icon block', () => {
    render(<Stat icon={<b data-test-own-icon="">i</b>} value="1" />);

    expect(document.querySelectorAll(ICON)).toHaveLength(1);
    expect($(ICON)!.getAttribute('aria-hidden')).toBe('true');
    expect($(`${ICON} [data-test-own-icon]`)).not.toBeNull();
  });

  test('stat-inner: content renders in its own wrapper, absent without it', () => {
    const { unmount } = render(<Stat value="1" content={<span data-test-spark="">spark</span>} />);
    expect($(`${CONTENT} [data-test-spark]`)!.textContent).toBe('spark');
    unmount();

    render(<Stat value="1" />);
    expect($(CONTENT)).toBeNull();
  });

  test('stat-inner: parts render in order: icon, label, value, delta, content', () => {
    render(<Stat icon="$" label="L" value="V" delta="D" content={<>C</>} />);

    const order = Array.from($(STAT)!.children).map((child) => child.textContent);
    expect(order).toEqual(['$', 'L', 'V', 'D', 'C']);
  });

  test('stat-inner: the anchor mode shares the same parts', () => {
    render(<Stat href="/r" icon={<>I</>} label="L" value="V" delta="D" variant="success" content={<>C</>} />);

    expect($(`a${STAT} ${ICON}`)!.textContent).toBe('I');
    expect($(`a${STAT} ${LABEL}`)!.textContent).toBe('L');
    expect($(`a${STAT} ${DELTA}`)!.className).toBe('wu-stat-delta success');
    expect($(`a${STAT} ${CONTENT}`)!.textContent).toBe('C');
  });
});
