import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { TimelineItem } from '../src/components/timeline-item';

const ITEM = '[data-test-wu-timeline-item]';
const TITLE = '[data-test-wu-timeline-title]';
const TIME = '[data-test-wu-timeline-timestamp]';
const DESCRIPTION = '[data-test-wu-timeline-description]';
const META = '[data-test-wu-timeline-meta]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);

describe('TimelineItem', () => {
  test('renders a list item with the kit item class', () => {
    render(<TimelineItem />);

    expect($(ITEM)!.tagName).toBe('LI');
    expect($(ITEM)!.className).toBe('wu-timeline-item');
  });

  test('kit variants add their modifier', () => {
    for (const variant of ['brand', 'success', 'warning', 'danger', 'info']) {
      const { unmount } = render(<TimelineItem variant={variant} />);
      expect($(ITEM)!.className, `${variant} renders ${variant}`).toBe(`wu-timeline-item ${variant}`);
      unmount();
    }
  });

  test('secondary and unknown variants render the default item', () => {
    for (const variant of ['secondary', 'complete', 'primary']) {
      const { unmount } = render(<TimelineItem variant={variant} />);
      expect($(ITEM)!.className, `${variant} renders the default`).toBe('wu-timeline-item');
      unmount();
    }
  });

  test('active sets aria-current step, both ways', () => {
    const { rerender } = render(<TimelineItem active />);
    expect($(ITEM)!.getAttribute('aria-current')).toBe('step');

    rerender(<TimelineItem active={false} />);
    expect($(ITEM)!.hasAttribute('aria-current')).toBe(false);
  });

  test('title renders the kit title part', () => {
    render(<TimelineItem title="Created" />);

    expect($(TITLE)!.tagName).toBe('P');
    expect($(TITLE)!.className).toBe('wu-timeline-title');
    expect($(TITLE)!.textContent).toBe('Created');
    expect($(ITEM)!.hasAttribute('title'), 'title is not the native attribute').toBe(false);
  });

  test('no title part without title or icon', () => {
    render(<TimelineItem timestamp="09:14" />);

    expect($(TITLE)).toBeNull();
  });

  test('icon renders a hidden icon inside the title', () => {
    render(<TimelineItem title="Paid" icon={<b data-test-own-icon="">$</b>} />);

    expect($(`${TITLE} span[aria-hidden="true"] [data-test-own-icon]`)).not.toBeNull();
    expect($(TITLE)!.textContent).toBe('$ Paid');
  });

  test('icon alone still renders the title part', () => {
    render(<TimelineItem icon={<b data-test-own-icon="">$</b>} />);

    expect($(`${TITLE} [data-test-own-icon]`)).not.toBeNull();
  });

  test('without icon the title has no icon span', () => {
    render(<TimelineItem title="Paid" />);

    expect($(`${TITLE} span`)).toBeNull();
  });

  test('timestamp renders the kit time part, absent without it', () => {
    const { unmount } = render(<TimelineItem timestamp="09:14" />);
    expect($(TIME)!.className).toBe('wu-timeline-time');
    expect($(TIME)!.textContent).toBe('09:14');
    unmount();

    render(<TimelineItem />);
    expect($(TIME)).toBeNull();
  });

  test('description renders the kit text part, absent without it', () => {
    const { unmount } = render(<TimelineItem description="Invoice sent" />);
    expect($(DESCRIPTION)!.tagName).toBe('P');
    expect($(DESCRIPTION)!.className).toBe('wu-timeline-text');
    expect($(DESCRIPTION)!.textContent).toBe('Invoice sent');
    unmount();

    render(<TimelineItem />);
    expect($(DESCRIPTION)).toBeNull();
  });

  test('children replace description', () => {
    render(
      <TimelineItem description="Ignored">
        <div data-test-own-body="">Custom body</div>
      </TimelineItem>,
    );

    expect($(`${ITEM} [data-test-own-body]`)!.textContent).toBe('Custom body');
    expect($(DESCRIPTION)).toBeNull();
    expect($(ITEM)!.textContent).not.toContain('Ignored');
  });

  test('meta renders a second time part, absent without it', () => {
    const { unmount } = render(<TimelineItem meta="by Ada" />);
    expect($(META)!.className).toBe('wu-timeline-time');
    expect($(META)!.textContent).toBe('by Ada');
    unmount();

    render(<TimelineItem />);
    expect($(META)).toBeNull();
  });

  test('parts render in order: title, time, description, meta', () => {
    render(<TimelineItem title="T" timestamp="S" description="D" meta="M" />);

    const order = Array.from($(ITEM)!.children).map((child) => child.textContent);
    expect(order).toEqual(['T', 'S', 'D', 'M']);
  });

  test('rest props land on the list item', () => {
    render(<TimelineItem className="extra" data-test-x="" />);

    expect($(ITEM)!.className).toBe('wu-timeline-item extra');
    expect($(ITEM)!.hasAttribute('data-test-x')).toBe(true);
  });
});
