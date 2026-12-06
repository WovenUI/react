import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Timeline } from '../src/components/timeline';
import { TimelineItem } from '../src/components/timeline-item';

const TIMELINE = '[data-test-wu-timeline]';
const ITEM = '[data-test-wu-timeline-item]';
const timeline = () => document.querySelector<HTMLElement>(TIMELINE)!;

describe('Timeline', () => {
  test('renders an ordered list with the kit timeline class', () => {
    render(<Timeline />);

    expect(timeline().tagName).toBe('OL');
    expect(timeline().className).toBe('wu-timeline');
  });

  test('children render the items', () => {
    render(
      <Timeline>
        <TimelineItem title="Created" />
        <TimelineItem title="Paid" />
      </Timeline>,
    );

    expect(document.querySelectorAll(`${TIMELINE} > li${ITEM}`)).toHaveLength(2);
  });

  test('items take roles and mark the active step', () => {
    render(
      <Timeline>
        <TimelineItem variant="success" title="Created" timestamp="09:14" description="Lead added" />
        <TimelineItem active title="Contacted" />
      </Timeline>,
    );

    expect(document.querySelector(`${ITEM}:first-child`)!.className).toBe('wu-timeline-item success');
    expect(document.querySelector(`${ITEM}:first-child`)!.hasAttribute('aria-current')).toBe(false);
    expect(document.querySelector(`${ITEM}:last-child`)!.getAttribute('aria-current')).toBe('step');
  });

  test('rest props land on the list', () => {
    render(<Timeline className="extra" data-test-x="" />);

    expect(timeline().className).toBe('wu-timeline extra');
    expect(timeline().hasAttribute('data-test-x')).toBe(true);
  });
});
